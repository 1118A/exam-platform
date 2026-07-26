from typing import List, Optional, Any
from sqlalchemy.orm import Session
from app.crud.base import CRUDBase
from app.models.result import Result, Certificate

class CRUDResult(CRUDBase[Result, Any, Any]):
    def get_by_attempt(self, db: Session, *, attempt_id: int) -> Optional[Result]:
        return db.query(Result).filter(Result.attempt_id == attempt_id).first()

    def get_by_student(self, db: Session, *, student_id: int) -> List[Result]:
        from app.models.attempt import ExamAttempt
        return db.query(Result).join(ExamAttempt).filter(ExamAttempt.student_id == student_id).all()

class CRUDCertificate(CRUDBase[Certificate, Any, Any]):
    def get_by_student(self, db: Session, *, student_id: int) -> List[Certificate]:
        return db.query(Certificate).filter(Certificate.student_id == student_id).all()

    def get_by_code(self, db: Session, *, verification_code: str) -> Optional[Certificate]:
        return db.query(Certificate).filter(Certificate.verification_code == verification_code).first()

    def create_certificate(
        self,
        db: Session,
        *,
        student_id: int,
        exam_id: int,
        certificate_url: str,
        verification_code: str
    ) -> Certificate:
        db_obj = Certificate(
            student_id=student_id,
            exam_id=exam_id,
            certificate_url=certificate_url,
            verification_code=verification_code
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

crud_result = CRUDResult(Result)
crud_certificate = CRUDCertificate(Certificate)
