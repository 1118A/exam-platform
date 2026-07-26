from datetime import datetime
from typing import List, Optional, Any
from sqlalchemy.orm import Session
from app.crud.base import CRUDBase
from app.models.attempt import ExamAttempt, ExamResponse
from app.schemas.attempt import ExamAttemptCreate

class CRUDExamAttempt(CRUDBase[ExamAttempt, ExamAttemptCreate, Any]):
    def create_attempt(self, db: Session, *, student_id: int, exam_id: int) -> ExamAttempt:
        db_obj = ExamAttempt(
            exam_id=exam_id,
            student_id=student_id,
            start_time=datetime.utcnow(),
            status="STARTED",
            score=0.0
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def get_by_student(self, db: Session, *, student_id: int) -> List[ExamAttempt]:
        return db.query(ExamAttempt).filter(ExamAttempt.student_id == student_id).all()

    def get_by_exam(self, db: Session, *, exam_id: int) -> List[ExamAttempt]:
        return db.query(ExamAttempt).filter(ExamAttempt.exam_id == exam_id).all()

crud_attempt = CRUDExamAttempt(ExamAttempt)
