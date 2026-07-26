from typing import List, Optional
from sqlalchemy.orm import Session
from app.crud.base import CRUDBase
from app.models.curriculum import Subject, Course, Chapter, Topic
from app.schemas.curriculum import (
    SubjectCreate, SubjectUpdate,
    CourseCreate, CourseUpdate,
    ChapterCreate, ChapterUpdate,
    TopicCreate, TopicUpdate
)

class CRUDSubject(CRUDBase[Subject, SubjectCreate, SubjectUpdate]):
    def get_by_code(self, db: Session, code: str) -> Optional[Subject]:
        return db.query(Subject).filter(Subject.code == code).first()

class CRUDCourse(CRUDBase[Course, CourseCreate, CourseUpdate]):
    def get_by_code(self, db: Session, code: str) -> Optional[Course]:
        return db.query(Course).filter(Course.code == code).first()
        
    def get_by_subject(self, db: Session, subject_id: int) -> List[Course]:
        return db.query(Course).filter(Course.subject_id == subject_id).all()

class CRUDChapter(CRUDBase[Chapter, ChapterCreate, ChapterUpdate]):
    def get_by_course(self, db: Session, course_id: int) -> List[Chapter]:
        return db.query(Chapter).filter(Chapter.course_id == course_id).all()

class CRUDTopic(CRUDBase[Topic, TopicCreate, TopicUpdate]):
    def get_by_chapter(self, db: Session, chapter_id: int) -> List[Topic]:
        return db.query(Topic).filter(Topic.chapter_id == chapter_id).all()

crud_subject = CRUDSubject(Subject)
crud_course = CRUDCourse(Course)
crud_chapter = CRUDChapter(Chapter)
crud_topic = CRUDTopic(Topic)
