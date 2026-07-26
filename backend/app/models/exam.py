from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, Float, Boolean
from sqlalchemy.orm import relationship
from app.db.base_class import Base

class ExamQuestion(Base):
    __tablename__ = "exam_question"
    
    exam_id = Column(Integer, ForeignKey("exam.id", ondelete="CASCADE"), primary_key=True)
    question_id = Column(Integer, ForeignKey("question.id", ondelete="CASCADE"), primary_key=True)
    order = Column(Integer, default=0)
    marks = Column(Float, nullable=True)  # Overrides default question marks if set

    # Relationships
    question = relationship("Question")

class Exam(Base):
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    course_id = Column(Integer, ForeignKey("course.id", ondelete="CASCADE"), nullable=False)
    creator_id = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    total_marks = Column(Float, default=0.0)
    passing_marks = Column(Float, default=0.0)
    duration_minutes = Column(Integer, default=60)
    is_published = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    course = relationship("Course")
    creator = relationship("User")
    
    # Cascade deletes to the association table
    exam_questions = relationship(
        "ExamQuestion", 
        back_populates="exam", 
        cascade="all, delete-orphan", 
        order_by="ExamQuestion.order"
    )

# Establish back_populates
ExamQuestion.exam = relationship("Exam", back_populates="exam_questions")
