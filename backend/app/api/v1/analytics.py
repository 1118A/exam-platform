from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.api import deps
from app.models.user import User, Role
from app.models.exam import Exam
from app.models.question import Question
from app.models.attempt import ExamAttempt
from app.models.result import Result
from app.schemas.common import APIResponse

router = APIRouter()

@router.get("/dashboard", response_model=APIResponse[dict])
def get_dashboard_metrics(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    """Retrieves high-level counts and exam completion success rates for teacher/admin dashboard dashboards."""
    student_count = db.query(User).join(User.roles).filter(Role.name == "Student").count()
    teacher_count = db.query(User).join(User.roles).filter(Role.name == "Teacher").count()
    exam_count = db.query(Exam).count()
    question_count = db.query(Question).count()
    attempt_count = db.query(ExamAttempt).count()
    
    passed_count = db.query(Result).filter(Result.passed == True).count()
    failed_count = db.query(Result).filter(Result.passed == False).count()
    
    success_rate = (passed_count / attempt_count * 100) if attempt_count > 0 else 0.0
    
    metrics = {
        "student_count": student_count,
        "teacher_count": teacher_count,
        "exam_count": exam_count,
        "question_count": question_count,
        "attempt_count": attempt_count,
        "success_rate": success_rate,
        "passed_count": passed_count,
        "failed_count": failed_count
    }
    return APIResponse(data=metrics)
