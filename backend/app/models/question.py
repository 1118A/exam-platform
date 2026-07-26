from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, Float, JSON
from sqlalchemy.orm import relationship
from app.db.base_class import Base

class Question(Base):
    id = Column(Integer, primary_key=True, index=True)
    question_text = Column(Text, nullable=False)
    type = Column(String(50), nullable=False)  # MCQ, CODING, THEORY
    options = Column(JSON, nullable=True)  # List of string options (for MCQ)
    correct_answer = Column(Text, nullable=False)  # Correct choice index (MCQ) or solution code/text
    explanation = Column(Text, nullable=True)
    hints = Column(JSON, nullable=True)  # List of hints
    difficulty = Column(String(50), nullable=False)  # EASY, MEDIUM, HARD
    bloom_taxonomy = Column(String(50), nullable=False)  # REMEMBER, UNDERSTAND, APPLY, ANALYZE, EVALUATE, CREATE
    estimated_time = Column(Integer, default=60)  # Estimated time in seconds
    marks = Column(Float, default=1.0)
    negative_marks = Column(Float, default=0.0)
    tags = Column(JSON, default=list)  # List of tags (strings)
    
    # Hierarchy links
    chapter_id = Column(Integer, ForeignKey("chapter.id", ondelete="SET NULL"), nullable=True)
    topic_id = Column(Integer, ForeignKey("topic.id", ondelete="SET NULL"), nullable=True)
    
    # Audit details
    author_id = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    author = relationship("User")
    chapter = relationship("Chapter")
    topic = relationship("Topic")
