from datetime import datetime
from typing import Dict, List, Optional
from pydantic import BaseModel, Field
from app.schemas.question import QuestionResponse

class ExamQuestionBase(BaseModel):
    question_id: int
    order: int = 0
    marks: Optional[float] = None

class ExamQuestionResponse(BaseModel):
    question_id: int
    order: int
    marks: Optional[float] = None
    question: QuestionResponse

    class Config:
        from_attributes = True

class ExamBase(BaseModel):
    title: str
    description: Optional[str] = None
    course_id: int
    passing_marks: float = 0.0
    duration_minutes: int = 60
    is_published: bool = False

class ExamCreate(ExamBase):
    questions: List[ExamQuestionBase] = []

class ExamUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    passing_marks: Optional[float] = None
    duration_minutes: Optional[int] = None
    is_published: Optional[bool] = None
    questions: Optional[List[ExamQuestionBase]] = None

class ExamResponse(ExamBase):
    id: int
    creator_id: Optional[int] = None
    total_marks: float
    created_at: datetime
    updated_at: datetime
    exam_questions: List[ExamQuestionResponse] = []

    class Config:
        from_attributes = True

# --- AI Exam Generation Schema ---
class ExamGenerateRequest(BaseModel):
    title: str
    description: Optional[str] = None
    course_id: int
    chapter_ids: List[int] = []
    # e.g., {"EASY": 3, "MEDIUM": 5, "HARD": 2} questions mapping
    question_distribution: Dict[str, int] = Field(
        default_factory=lambda: {"EASY": 3, "MEDIUM": 5, "HARD": 2}
    )
    question_types: List[str] = Field(default_factory=lambda: ["MCQ"])
    duration_minutes: int = 60
    passing_marks: float = 10.0
