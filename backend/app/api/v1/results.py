from typing import List, Optional
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api import deps
from app.core.exceptions import APIException
from app.crud.crud_result import crud_result, crud_certificate
from app.models.user import User
from app.models.attempt import ExamAttempt
from app.models.exam import Exam
from app.schemas.common import APIResponse
from app.schemas.result import ResultResponse, CertificateResponse, LeaderboardResponse, LeaderboardItem

router = APIRouter()

@router.get("/attempt/{attempt_id}", response_model=APIResponse[ResultResponse])
def get_attempt_result(
    attempt_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """Retrieves the result of a specific exam attempt. Restricted to owner or Teachers."""
    attempt = db.query(ExamAttempt).filter(ExamAttempt.id == attempt_id).first()
    if not attempt:
        raise APIException(status_code=404, message="Attempt session not found", error_code="ATTEMPT_NOT_FOUND")
        
    is_teacher = any(r.name in ["Admin", "Teacher"] for r in current_user.roles)
    if attempt.student_id != current_user.id and not is_teacher:
        raise APIException(status_code=403, message="Access denied", error_code="AUTH_FORBIDDEN")

    result = crud_result.get_by_attempt(db, attempt_id=attempt_id)
    if not result:
        raise APIException(status_code=404, message="Result details not found", error_code="RESULT_NOT_FOUND")
        
    return APIResponse(data=ResultResponse.model_validate(result))

@router.get("/leaderboard/{exam_id}", response_model=APIResponse[LeaderboardResponse])
def get_exam_leaderboard(
    exam_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """Generates the leaderboard for an exam, ranking student scores and completion times."""
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise APIException(status_code=404, message="Exam not found", error_code="EXAM_NOT_FOUND")

    # Fetch attempts sorted by score descending
    # In case of tie, sort by time taken ascending
    attempts = db.query(ExamAttempt).filter(
        ExamAttempt.exam_id == exam_id,
        ExamAttempt.status == "EVALUATED"
    ).all()

    # Sort manually in memory
    def attempt_sort_key(att: ExamAttempt):
        # Calculate time taken in seconds (default to duration if no end time)
        time_taken = (att.end_time - att.start_time).total_seconds() if att.end_time else float('inf')
        # We want highest score first, then smallest time taken
        return (-att.score, time_taken)

    sorted_attempts = sorted(attempts, key=attempt_sort_key)

    leaderboard_items = []
    for rank, att in enumerate(sorted_attempts, start=1):
        leaderboard_items.append(
            LeaderboardItem(
                student_id=att.student_id,
                username=att.student.username,
                total_exams=1,
                average_score=float(att.score),
                rank=rank
            )
        )

    response_data = LeaderboardResponse(
        exam_id=exam_id,
        exam_title=exam.title,
        items=leaderboard_items
    )
    return APIResponse(data=response_data)

@router.get("/certificates/verify/{verification_code}", response_model=APIResponse[CertificateResponse])
def verify_certificate(
    verification_code: str,
    db: Session = Depends(deps.get_db)
):
    """Public verification endpoint to validate completion certificates."""
    cert = crud_certificate.get_by_code(db, verification_code=verification_code)
    if not cert:
        raise APIException(status_code=404, message="Certificate code is invalid", error_code="CERTIFICATE_INVALID")
        
    return APIResponse(data=CertificateResponse.model_validate(cert), message="Certificate verified successfully")
