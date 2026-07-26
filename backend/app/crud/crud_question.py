from typing import List, Optional
from sqlalchemy.orm import Session
from app.crud.base import CRUDBase
from app.models.question import Question
from app.schemas.question import QuestionCreate, QuestionUpdate

class CRUDQuestion(CRUDBase[Question, QuestionCreate, QuestionUpdate]):
    def create_with_author(self, db: Session, *, obj_in: QuestionCreate, author_id: int) -> Question:
        obj_in_data = obj_in.model_dump()
        db_obj = Question(**obj_in_data, author_id=author_id)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def get_by_chapter(self, db: Session, *, chapter_id: int, skip: int = 0, limit: int = 100) -> List[Question]:
        return db.query(Question).filter(Question.chapter_id == chapter_id).offset(skip).limit(limit).all()

    def get_by_topic(self, db: Session, *, topic_id: int, skip: int = 0, limit: int = 100) -> List[Question]:
        return db.query(Question).filter(Question.topic_id == topic_id).offset(skip).limit(limit).all()

crud_question = CRUDQuestion(Question)
