from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, Float, Boolean
from sqlalchemy.orm import relationship
from app.db.base_class import Base

class ExamAttempt(Base):
    __tablename__ = "exam_attempt"
    
    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exam.id", ondelete="CASCADE"), nullable=False)
    student_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    start_time = Column(DateTime, default=datetime.utcnow)
    end_time = Column(DateTime, nullable=True)
    status = Column(String(50), default="STARTED")  # STARTED, COMPLETED, EVALUATED
    score = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    exam = relationship("Exam")
    student = relationship("User")
    responses = relationship("ExamResponse", back_populates="attempt", cascade="all, delete-orphan")

class ExamResponse(Base):
    __tablename__ = "exam_response"
    
    id = Column(Integer, primary_key=True, index=True)
    attempt_id = Column(Integer, ForeignKey("exam_attempt.id", ondelete="CASCADE"), nullable=False)
    question_id = Column(Integer, ForeignKey("question.id", ondelete="CASCADE"), nullable=False)
    student_answer = Column(Text, nullable=True)
    marks_obtained = Column(Float, default=0.0)
    evaluator_feedback = Column(Text, nullable=True)
    is_correct = Column(Boolean, default=False)

    # Relationships
    attempt = relationship("ExamAttempt", back_populates="responses")
    question = relationship("Question")
