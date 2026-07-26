from typing import Any, Generic, Optional, TypeVar
from pydantic import BaseModel

DataType = TypeVar("DataType")

class ErrorDetail(BaseModel):
    code: str
    message: str
    details: Optional[Any] = None

class APIResponse(BaseModel, Generic[DataType]):
    success: bool = True
    data: Optional[DataType] = None
    message: Optional[str] = "Success"
    error: Optional[ErrorDetail] = None
