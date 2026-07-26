from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel

class ExamResponseSubmit(BaseModel):
    question_id: int
    student_answer: str

class ExamAttemptCreate(BaseModel):
    exam_id: int

class ExamAttemptSubmit(BaseModel):
    responses: List[ExamResponseSubmit]

class ExamResponseResponse(BaseModel):
    id: int
    question_id: int
    student_answer: Optional[str] = None
    marks_obtained: float
    evaluator_feedback: Optional[str] = None
    is_correct: bool

    class Config:
        from_attributes = True

class ExamAttemptResponse(BaseModel):
    id: int
    exam_id: int
    student_id: int
    start_time: datetime
    end_time: Optional[datetime] = None
    status: str
    score: float
    responses: List[ExamResponseResponse] = []

    class Config:
        from_attributes = True
