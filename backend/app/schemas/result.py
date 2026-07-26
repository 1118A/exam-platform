from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel

class ResultResponse(BaseModel):
    id: int
    attempt_id: int
    total_score: float
    percentage: float
    passed: bool
    grade: Optional[str] = None
    feedback: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class CertificateResponse(BaseModel):
    id: int
    student_id: int
    exam_id: int
    certificate_url: str
    verification_code: str
    issue_date: datetime

    class Config:
        from_attributes = True

class LeaderboardItem(BaseModel):
    student_id: int
    username: str
    total_exams: int
    average_score: float
    rank: int

class LeaderboardResponse(BaseModel):
    exam_id: int
    exam_title: str
    items: List[LeaderboardItem]
