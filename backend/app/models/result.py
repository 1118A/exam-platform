import uuid
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, Float, Boolean
from sqlalchemy.orm import relationship
from app.db.base_class import Base

class Result(Base):
    id = Column(Integer, primary_key=True, index=True)
    attempt_id = Column(Integer, ForeignKey("exam_attempt.id", ondelete="CASCADE"), nullable=False, unique=True)
    total_score = Column(Float, default=0.0)
    percentage = Column(Float, default=0.0)
    passed = Column(Boolean, default=False)
    grade = Column(String(10), nullable=True)
    feedback = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    attempt = relationship("ExamAttempt")

class Certificate(Base):
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    exam_id = Column(Integer, ForeignKey("exam.id", ondelete="CASCADE"), nullable=False)
    certificate_url = Column(String(500), nullable=False)
    verification_code = Column(String(100), unique=True, default=lambda: str(uuid.uuid4()), index=True)
    issue_date = Column(DateTime, default=datetime.utcnow)

    # Relationships
    student = relationship("User")
    exam = relationship("Exam")
