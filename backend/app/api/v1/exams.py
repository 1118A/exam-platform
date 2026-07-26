import random
from typing import List, Optional
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api import deps
from app.core.exceptions import APIException
from app.crud.crud_exam import crud_exam
from app.crud.crud_question import crud_question
from app.models.user import User
from app.models.question import Question
from app.schemas.common import APIResponse
from app.schemas.exam import ExamResponse, ExamCreate, ExamUpdate, ExamGenerateRequest, ExamQuestionBase
from app.schemas.question import QuestionCreate
from app.services.ai_service import ai_service

router = APIRouter()

@router.get("/", response_model=APIResponse[List[ExamResponse]])
def list_exams(
    course_id: Optional[int] = None,
    is_published: Optional[bool] = None,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """Retrieves all exams. Filters by course_id and publication state."""
    query = db.query(crud_exam.model)
    if course_id:
        query = query.filter(crud_exam.model.course_id == course_id)
    if is_published is not None:
        query = query.filter(crud_exam.model.is_published == is_published)
    
    exams = query.all()
    return APIResponse(data=[ExamResponse.model_validate(e) for e in exams])

@router.get("/{exam_id}", response_model=APIResponse[ExamResponse])
def get_exam_by_id(
    exam_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """Retrieves a specific exam by ID."""
    exam = crud_exam.get(db, id=exam_id)
    if not exam:
        raise APIException(status_code=404, message="Exam not found", error_code="EXAM_NOT_FOUND")
    return APIResponse(data=ExamResponse.model_validate(exam))

@router.post("/", response_model=APIResponse[ExamResponse], status_code=status.HTTP_201_CREATED)
def create_exam(
    obj_in: ExamCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    """Creates a new exam manually. Restricted to Teachers/Admins."""
    exam = crud_exam.create_with_creator(db, obj_in=obj_in, creator_id=current_user.id)
    return APIResponse(data=ExamResponse.model_validate(exam), message="Exam created successfully")

@router.put("/{exam_id}", response_model=APIResponse[ExamResponse])
def update_exam(
    exam_id: int,
    obj_in: ExamUpdate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    """Updates exam details or associated question links. Restricted to Teachers/Admins."""
    exam = crud_exam.get(db, id=exam_id)
    if not exam:
        raise APIException(status_code=404, message="Exam not found", error_code="EXAM_NOT_FOUND")
    exam = crud_exam.update_exam(db, db_obj=exam, obj_in=obj_in)
    return APIResponse(data=ExamResponse.model_validate(exam), message="Exam updated successfully")

@router.delete("/{exam_id}", response_model=APIResponse[ExamResponse])
def delete_exam(
    exam_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    """Deletes an exam. Restricted to Teachers/Admins."""
    exam = crud_exam.get(db, id=exam_id)
    if not exam:
        raise APIException(status_code=404, message="Exam not found", error_code="EXAM_NOT_FOUND")
    crud_exam.remove(db, id=exam_id)
    return APIResponse(data=ExamResponse.model_validate(exam), message="Exam deleted successfully")

@router.post("/generate", response_model=APIResponse[ExamResponse])
def generate_exam_ai(
    req: ExamGenerateRequest,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    """Generates an exam automatically. Pulls questions from database or calls Groq to generate deficit."""
    # 1. Fetch available questions matching filters
    query = db.query(Question).filter(Question.chapter_id.in_(req.chapter_ids))
    if req.question_types:
        query = query.filter(Question.type.in_(req.question_types))
        
    db_questions = query.all()
    
    selected_questions: List[Question] = []
    # Group DB questions by difficulty
    by_diff = {"EASY": [], "MEDIUM": [], "HARD": []}
    for q in db_questions:
        by_diff[q.difficulty.upper()].append(q)

    # 2. Pick questions, generate remaining via AI if not enough
    for diff, count_needed in req.question_distribution.items():
        available = by_diff.get(diff.upper(), [])
        if len(available) >= count_needed:
            selected_questions.extend(random.sample(available, count_needed))
        else:
            # We have a deficit! Pick all available
            selected_questions.extend(available)
            deficit = count_needed - len(available)
            
            # Generate the remaining count using AI
            # We fetch chapter context for generation
            context = ""
            if req.chapter_ids:
                from app.models.curriculum import Chapter
                chaps = db.query(Chapter).filter(Chapter.id.in_(req.chapter_ids)).all()
                context = "; ".join([c.name + ": " + (c.description or "") for c in chaps])

            # Call AI generation
            for q_type in req.question_types:
                try:
                    generated = ai_service.generate_questions(
                        context=context,
                        question_type=q_type,
                        difficulty=diff,
                        bloom_taxonomy="APPLY",
                        count=deficit
                    )
                except Exception:
                    generated = []

                for q_data in generated:
                    q_obj = QuestionCreate(
                        question_text=q_data.get("question_text", "AI Question"),
                        type=q_type,
                        options=q_data.get("options"),
                        correct_answer=str(q_data.get("correct_answer", "")),
                        explanation=q_data.get("explanation"),
                        hints=q_data.get("hints"),
                        difficulty=diff,
                        bloom_taxonomy="APPLY",
                        estimated_time=q_data.get("estimated_time", 60),
                        marks=q_data.get("marks", 2.0),
                        negative_marks=q_data.get("negative_marks", 0.0),
                        tags=q_data.get("tags", []),
                        chapter_id=req.chapter_ids[0] if req.chapter_ids else None
                    )
                    db_q = crud_question.create_with_author(db, obj_in=q_obj, author_id=current_user.id)
                    selected_questions.append(db_q)

    # 3. Create the exam structure
    exam_in = ExamCreate(
        title=req.title,
        description=req.description,
        course_id=req.course_id,
        passing_marks=req.passing_marks,
        duration_minutes=req.duration_minutes,
        is_published=False,
        questions=[
            ExamQuestionBase(question_id=q.id, order=idx)
            for idx, q in enumerate(selected_questions)
        ]
    )

    exam = crud_exam.create_with_creator(db, obj_in=exam_in, creator_id=current_user.id)
    return APIResponse(data=ExamResponse.model_validate(exam), message="AI Exam generated successfully")
