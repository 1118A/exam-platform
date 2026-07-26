from typing import List, Optional
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api import deps
from app.core.exceptions import APIException
from app.crud.crud_curriculum import crud_chapter, crud_topic
from app.crud.crud_question import crud_question
from app.models.user import User
from app.schemas.common import APIResponse
from app.schemas.question import QuestionResponse, QuestionCreate, QuestionUpdate, QuestionGenerateRequest
from app.services.ai_service import ai_service

router = APIRouter()

@router.get("/", response_model=APIResponse[List[QuestionResponse]])
def list_questions(
    course_id: Optional[int] = None,
    chapter_id: Optional[int] = None,
    topic_id: Optional[int] = None,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    """Lists questions in the question bank. Filterable by curriculum level."""
    # Custom query based on filters
    query = db.query(crud_question.model)
    if topic_id:
        query = query.filter(crud_question.model.topic_id == topic_id)
    elif chapter_id:
        query = query.filter(crud_question.model.chapter_id == chapter_id)
    elif course_id:
        # Resolve all chapters under course
        from app.models.curriculum import Chapter
        query = query.join(Chapter).filter(Chapter.course_id == course_id)

    questions = query.all()
    return APIResponse(data=[QuestionResponse.model_validate(q) for q in questions])

@router.post("/", response_model=APIResponse[QuestionResponse], status_code=status.HTTP_201_CREATED)
def create_question_manual(
    obj_in: QuestionCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    """Creates a question manually. Restricted to Teachers/Admins."""
    question = crud_question.create_with_author(db, obj_in=obj_in, author_id=current_user.id)
    return APIResponse(data=QuestionResponse.model_validate(question), message="Question added successfully")

@router.post("/generate", response_model=APIResponse[List[QuestionResponse]])
def generate_questions_ai(
    req: QuestionGenerateRequest,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    """Generates questions using Groq API. Performs duplicate detection and RAG lookup."""
    # Retrieve reference context from ChromaDB if text_context is not provided
    context = req.text_context
    if not context and req.course_id:
        search_query = ""
        if req.topic_id:
            topic = crud_topic.get(db, id=req.topic_id)
            if topic:
                search_query += f" {topic.name}"
        if req.chapter_id:
            chapter = crud_chapter.get(db, id=req.chapter_id)
            if chapter:
                search_query += f" {chapter.name}"
                
        if search_query.strip():
            context = ai_service.retrieve_relevant_context(req.course_id, query=search_query, limit=3)

    try:
        # Call Groq AI service to generate questions
        generated_data = ai_service.generate_questions(
            context=context,
            question_type=req.type,
            difficulty=req.difficulty,
            bloom_taxonomy=req.bloom_taxonomy or "APPLY",
            count=req.count
        )
    except Exception as e:
        raise APIException(
            status_code=500,
            message=f"AI generation failed: {str(e)}",
            error_code="AI_GENERATION_FAILED"
        )

    created_questions = []
    # Deduplicate and save
    for q_data in generated_data:
        q_text = q_data.get("question_text", "")
        if not q_text:
            continue
            
        # Check against existing database questions
        is_dup = False
        existing_questions = db.query(crud_question.model).limit(200).all()
        for existing in existing_questions:
            if ai_service.detect_duplicate(q_text, existing.question_text):
                is_dup = True
                break
                
        if is_dup:
            continue
            
        q_obj = QuestionCreate(
            question_text=q_text,
            type=q_data.get("type", req.type),
            options=q_data.get("options"),
            correct_answer=str(q_data.get("correct_answer", "")),
            explanation=q_data.get("explanation"),
            hints=q_data.get("hints"),
            difficulty=q_data.get("difficulty", req.difficulty),
            bloom_taxonomy=q_data.get("bloom_taxonomy", req.bloom_taxonomy or "APPLY"),
            estimated_time=q_data.get("estimated_time", 60),
            marks=q_data.get("marks", 1.0),
            negative_marks=q_data.get("negative_marks", 0.0),
            tags=q_data.get("tags", []),
            chapter_id=req.chapter_id,
            topic_id=req.topic_id
        )
        
        db_question = crud_question.create_with_author(db, obj_in=q_obj, author_id=current_user.id)
        created_questions.append(db_question)

    return APIResponse(
        data=[QuestionResponse.model_validate(q) for q in created_questions],
        message=f"Generated {len(created_questions)} new questions. {req.count - len(created_questions)} duplicates skipped."
    )
