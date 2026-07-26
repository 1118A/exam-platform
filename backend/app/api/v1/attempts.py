from datetime import datetime
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api import deps
from app.core.exceptions import APIException
from app.crud.crud_attempt import crud_attempt
from app.crud.crud_result import crud_result, crud_certificate
from app.crud.crud_notification import crud_notification
from app.models.user import User
from app.models.exam import Exam, ExamQuestion
from app.models.attempt import ExamAttempt, ExamResponse
from app.models.result import Result
from app.schemas.common import APIResponse
from app.schemas.attempt import ExamAttemptResponse, ExamAttemptCreate, ExamAttemptSubmit
from app.services.evaluation_service import evaluation_service
from app.services.certificate_service import certificate_service

router = APIRouter()

@router.post("/", response_model=APIResponse[ExamAttemptResponse], status_code=status.HTTP_201_CREATED)
def start_exam_attempt(
    obj_in: ExamAttemptCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """Starts a new exam attempt session for a student."""
    exam = db.query(Exam).filter(Exam.id == obj_in.exam_id).first()
    if not exam:
        raise APIException(status_code=404, message="Exam not found", error_code="EXAM_NOT_FOUND")
    if not exam.is_published:
        raise APIException(status_code=400, message="Exam is not published yet", error_code="EXAM_NOT_PUBLISHED")

    # Check if there's an ongoing attempt
    ongoing = db.query(ExamAttempt).filter(
        ExamAttempt.student_id == current_user.id,
        ExamAttempt.exam_id == obj_in.exam_id,
        ExamAttempt.status == "STARTED"
    ).first()
    
    if ongoing:
        return APIResponse(data=ExamAttemptResponse.model_validate(ongoing), message="Resuming ongoing attempt")

    attempt = crud_attempt.create_attempt(db, student_id=current_user.id, exam_id=obj_in.exam_id)
    return APIResponse(data=ExamAttemptResponse.model_validate(attempt), message="Exam attempt started")

@router.post("/{attempt_id}/submit", response_model=APIResponse[ExamAttemptResponse])
def submit_exam_attempt(
    attempt_id: int,
    submission: ExamAttemptSubmit,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """Submits student answers, runs MCQ/AI grading, computes score, saves results, and generates certificate."""
    attempt = db.query(ExamAttempt).filter(
        ExamAttempt.id == attempt_id,
        ExamAttempt.student_id == current_user.id
    ).first()
    
    if not attempt:
        raise APIException(status_code=404, message="Attempt session not found", error_code="ATTEMPT_NOT_FOUND")
    if attempt.status != "STARTED":
        raise APIException(status_code=400, message="Attempt is already evaluated or closed", error_code="ATTEMPT_CLOSED")

    exam = db.query(Exam).filter(Exam.id == attempt.exam_id).first()
    
    # Track student responses and grade them
    total_score = 0.0
    responses_list = []
    
    # Store questions list for easy lookup
    exam_questions = {eq.question_id: eq for eq in exam.exam_questions}

    for resp in submission.responses:
        q_id = resp.question_id
        if q_id not in exam_questions:
            continue  # Question not in this exam
            
        eq_link = exam_questions[q_id]
        question = eq_link.question
        
        # Override marks if custom marks are defined in the exam-question association
        q_max_marks = eq_link.marks if eq_link.marks is not None else question.marks

        # Temporarily store original marks to pass correct max marks to evaluator
        orig_marks = question.marks
        question.marks = q_max_marks

        # Grade
        grade_res = evaluation_service.evaluate_response(question, resp.student_answer)
        total_score += grade_res["marks_obtained"]

        # Restore original question marks
        question.marks = orig_marks

        response_db = ExamResponse(
            attempt_id=attempt.id,
            question_id=q_id,
            student_answer=resp.student_answer,
            marks_obtained=grade_res["marks_obtained"],
            is_correct=grade_res["is_correct"],
            evaluator_feedback=grade_res["feedback"]
        )
        db.add(response_db)
        responses_list.append(response_db)

    # Update attempt status
    attempt.status = "EVALUATED"
    attempt.end_time = datetime.utcnow()
    attempt.score = total_score
    db.add(attempt)
    db.flush()

    # Calculate percentage
    max_exam_marks = exam.total_marks if exam.total_marks > 0 else 1.0
    pct = (total_score / max_exam_marks) * 100
    passed = total_score >= exam.passing_marks

    # Map grade
    grade = "F"
    if pct >= 90: grade = "A+"
    elif pct >= 80: grade = "A"
    elif pct >= 70: grade = "B"
    elif pct >= 60: grade = "C"
    elif pct >= 50: grade = "D"

    # Create Result
    result = Result(
        attempt_id=attempt.id,
        total_score=total_score,
        percentage=pct,
        passed=passed,
        grade=grade,
        feedback=f"Completed exam with {total_score:.2f}/{max_exam_marks:.2f} points."
    )
    db.add(result)
    db.flush()

    # Issue certificate if student passed
    cert_url = None
    cert_code = None
    if passed:
        import uuid
        cert_code = str(uuid.uuid4())
        try:
            cert_url = certificate_service.generate_pdf_certificate(
                student_name=current_user.username,
                exam_title=exam.title,
                percentage=pct,
                verification_code=cert_code
            )
            crud_certificate.create_certificate(
                db,
                student_id=current_user.id,
                exam_id=exam.id,
                certificate_url=cert_url,
                verification_code=cert_code
            )
        except Exception as e:
            # Don't fail the submission transaction if certificate generation fails
            import logging
            logger = logging.getLogger("app")
            logger.error(f"Certificate generation failed: {e}")

    # Send Notification to student
    notification_msg = f"Your attempt for '{exam.title}' has been evaluated. Score: {total_score}/{max_exam_marks} ({pct:.1f}%). Status: {'PASSED' if passed else 'FAILED'}."
    crud_notification.create_notification(
        db,
        user_id=current_user.id,
        title="Exam Evaluated",
        message=notification_msg,
        type="evaluated"
    )

    db.commit()
    db.refresh(attempt)
    return APIResponse(data=ExamAttemptResponse.model_validate(attempt), message="Exam submitted and evaluated successfully")
