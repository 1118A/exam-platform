from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field

class QuestionBase(BaseModel):
    question_text: str
    type: str  # MCQ, CODING, THEORY
    options: Optional[List[str]] = None
    correct_answer: str
    explanation: Optional[str] = None
    hints: Optional[List[str]] = None
    difficulty: str  # EASY, MEDIUM, HARD
    bloom_taxonomy: str  # REMEMBER, UNDERSTAND, APPLY, ANALYZE, EVALUATE, CREATE
    estimated_time: int = 60  # in seconds
    marks: float = 1.0
    negative_marks: float = 0.0
    tags: List[str] = []

class QuestionCreate(QuestionBase):
    chapter_id: Optional[int] = None
    topic_id: Optional[int] = None

class QuestionUpdate(BaseModel):
    question_text: Optional[str] = None
    type: Optional[str] = None
    options: Optional[List[str]] = None
    correct_answer: Optional[str] = None
    explanation: Optional[str] = None
    hints: Optional[List[str]] = None
    difficulty: Optional[str] = None
    bloom_taxonomy: Optional[str] = None
    estimated_time: Optional[int] = None
    marks: Optional[float] = None
    negative_marks: Optional[float] = None
    tags: Optional[List[str]] = None
    chapter_id: Optional[int] = None
    topic_id: Optional[int] = None

class QuestionResponse(QuestionBase):
    id: int
    chapter_id: Optional[int] = None
    topic_id: Optional[int] = None
    author_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- AI Question Generation Schemas ---
class QuestionGenerateRequest(BaseModel):
    course_id: int
    chapter_id: Optional[int] = None
    topic_id: Optional[int] = None
    text_context: Optional[str] = None  # Raw text snippet or PDF extracted text
    type: str = "MCQ"  # MCQ, CODING, THEORY
    difficulty: str = "MEDIUM"  # EASY, MEDIUM, HARD
    bloom_taxonomy: Optional[str] = "APPLY"  # REMEMBER, UNDERSTAND, etc.
    count: int = Field(default=5, ge=1, le=20)
