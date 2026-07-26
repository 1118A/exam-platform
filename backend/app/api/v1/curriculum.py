from typing import List, Optional
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api import deps
from app.core.exceptions import APIException
from app.crud.crud_curriculum import crud_subject, crud_course, crud_chapter, crud_topic
from app.models.user import User
from app.schemas.common import APIResponse
from app.schemas.curriculum import (
    SubjectCreate, SubjectUpdate, SubjectResponse,
    CourseCreate, CourseUpdate, CourseResponse,
    ChapterCreate, ChapterUpdate, ChapterResponse,
    TopicCreate, TopicUpdate, TopicResponse
)

router = APIRouter()

# --- Subjects ---
@router.get("/subjects", response_model=APIResponse[List[SubjectResponse]])
def get_subjects(db: Session = Depends(deps.get_db), current_user: User = Depends(deps.get_current_user)):
    subjects = crud_subject.get_multi(db, limit=500)
    return APIResponse(data=[SubjectResponse.model_validate(s) for s in subjects])

@router.post("/subjects", response_model=APIResponse[SubjectResponse], status_code=status.HTTP_201_CREATED)
def create_subject(
    obj_in: SubjectCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    existing = crud_subject.get_by_code(db, code=obj_in.code)
    if existing:
        raise APIException(status_code=400, message="Subject code already exists", error_code="CURRICULUM_SUBJECT_EXISTS")
    subject = crud_subject.create(db, obj_in=obj_in)
    # Track creator
    subject.created_by = current_user.id
    db.add(subject)
    db.commit()
    db.refresh(subject)
    return APIResponse(data=SubjectResponse.model_validate(subject), message="Subject created successfully")

# --- Courses ---
@router.get("/courses", response_model=APIResponse[List[CourseResponse]])
def get_courses(
    subject_id: Optional[int] = None,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    if subject_id:
        courses = crud_course.get_by_subject(db, subject_id=subject_id)
    else:
        courses = crud_course.get_multi(db, limit=500)
    return APIResponse(data=[CourseResponse.model_validate(c) for c in courses])

@router.post("/courses", response_model=APIResponse[CourseResponse], status_code=status.HTTP_201_CREATED)
def create_course(
    obj_in: CourseCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    existing = crud_course.get_by_code(db, code=obj_in.code)
    if existing:
        raise APIException(status_code=400, message="Course code already exists", error_code="CURRICULUM_COURSE_EXISTS")
    course = crud_course.create(db, obj_in=obj_in)
    course.created_by = current_user.id
    db.add(course)
    db.commit()
    db.refresh(course)
    return APIResponse(data=CourseResponse.model_validate(course), message="Course created successfully")

# --- Chapters ---
@router.get("/chapters", response_model=APIResponse[List[ChapterResponse]])
def get_chapters(
    course_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    chapters = crud_chapter.get_by_course(db, course_id=course_id)
    return APIResponse(data=[ChapterResponse.model_validate(c) for c in chapters])

@router.post("/chapters", response_model=APIResponse[ChapterResponse], status_code=status.HTTP_201_CREATED)
def create_chapter(
    obj_in: ChapterCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    chapter = crud_chapter.create(db, obj_in=obj_in)
    chapter.created_by = current_user.id
    db.add(chapter)
    db.commit()
    db.refresh(chapter)
    return APIResponse(data=ChapterResponse.model_validate(chapter), message="Chapter created successfully")

# --- Topics ---
@router.get("/topics", response_model=APIResponse[List[TopicResponse]])
def get_topics(
    chapter_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    topics = crud_topic.get_by_chapter(db, chapter_id=chapter_id)
    return APIResponse(data=[TopicResponse.model_validate(t) for t in topics])

@router.post("/topics", response_model=APIResponse[TopicResponse], status_code=status.HTTP_201_CREATED)
def create_topic(
    obj_in: TopicCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    topic = crud_topic.create(db, obj_in=obj_in)
    topic.created_by = current_user.id
    db.add(topic)
    db.commit()
    db.refresh(topic)
    return APIResponse(data=TopicResponse.model_validate(topic), message="Topic created successfully")
