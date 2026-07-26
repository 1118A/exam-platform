from typing import List, Optional
from sqlalchemy.orm import Session
from app.crud.base import CRUDBase
from app.models.exam import Exam, ExamQuestion
from app.models.question import Question
from app.schemas.exam import ExamCreate, ExamUpdate

class CRUDExam(CRUDBase[Exam, ExamCreate, ExamUpdate]):
    def create_with_creator(self, db: Session, *, obj_in: ExamCreate, creator_id: int) -> Exam:
        db_obj = Exam(
            title=obj_in.title,
            description=obj_in.description,
            course_id=obj_in.course_id,
            passing_marks=obj_in.passing_marks,
            duration_minutes=obj_in.duration_minutes,
            is_published=obj_in.is_published,
            creator_id=creator_id,
            total_marks=0.0
        )
        db.add(db_obj)
        db.flush()

        total_marks = 0.0
        for eq_in in obj_in.questions:
            question = db.query(Question).filter(Question.id == eq_in.question_id).first()
            if not question:
                continue
            marks = eq_in.marks if eq_in.marks is not None else question.marks
            total_marks += marks
            
            eq_db = ExamQuestion(
                exam_id=db_obj.id,
                question_id=eq_in.question_id,
                order=eq_in.order,
                marks=eq_in.marks
            )
            db.add(eq_db)
            
        db_obj.total_marks = total_marks
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update_exam(self, db: Session, *, db_obj: Exam, obj_in: ExamUpdate) -> Exam:
        update_data = obj_in.model_dump(exclude_unset=True)
        questions_in = update_data.pop("questions", None)
        
        for field in update_data:
            if hasattr(db_obj, field):
                setattr(db_obj, field, update_data[field])

        if questions_in is not None:
            # Remove existing links
            db.query(ExamQuestion).filter(ExamQuestion.exam_id == db_obj.id).delete()
            
            total_marks = 0.0
            for eq_in in questions_in:
                # eq_in can be dict or Pydantic model
                q_id = eq_in.question_id if hasattr(eq_in, "question_id") else eq_in.get("question_id")
                q_order = eq_in.order if hasattr(eq_in, "order") else eq_in.get("order", 0)
                q_marks = eq_in.marks if hasattr(eq_in, "marks") else eq_in.get("marks")

                question = db.query(Question).filter(Question.id == q_id).first()
                if not question:
                    continue
                marks = q_marks if q_marks is not None else question.marks
                total_marks += marks
                
                eq_db = ExamQuestion(
                    exam_id=db_obj.id,
                    question_id=q_id,
                    order=q_order,
                    marks=q_marks
                )
                db.add(eq_db)
            db_obj.total_marks = total_marks

        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

crud_exam = CRUDExam(Exam)
