from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel

# --- Topic Schemas ---
class TopicBase(BaseModel):
    name: str
    description: Optional[str] = None

class TopicCreate(TopicBase):
    chapter_id: int

class TopicUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class TopicResponse(TopicBase):
    id: int
    chapter_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Chapter Schemas ---
class ChapterBase(BaseModel):
    name: str
    description: Optional[str] = None

class ChapterCreate(ChapterBase):
    course_id: int

class ChapterUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class ChapterResponse(ChapterBase):
    id: int
    course_id: int
    created_at: datetime
    topics: List[TopicResponse] = []

    class Config:
        from_attributes = True

# --- Course Schemas ---
class CourseBase(BaseModel):
    name: str
    code: str
    description: Optional[str] = None

class CourseCreate(CourseBase):
    subject_id: int

class CourseUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None

class CourseResponse(CourseBase):
    id: int
    subject_id: int
    created_at: datetime
    chapters: List[ChapterResponse] = []

    class Config:
        from_attributes = True

# --- Subject Schemas ---
class SubjectBase(BaseModel):
    name: str
    code: str
    description: Optional[str] = None

class SubjectCreate(SubjectBase):
    pass

class SubjectUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None

class SubjectResponse(SubjectBase):
    id: int
    created_at: datetime
    courses: List[CourseResponse] = []

    class Config:
        from_attributes = True
