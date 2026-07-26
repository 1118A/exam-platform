# Import all the models, so that Base has them before being
# imported by Alembic or used elsewhere.
from app.db.base_class import Base  # noqa
from app.models.user import User, Role, Permission, user_roles, role_permissions  # noqa
from app.models.curriculum import Subject, Course, Chapter, Topic  # noqa
from app.models.question import Question  # noqa
from app.models.exam import Exam, ExamQuestion  # noqa
from app.models.attempt import ExamAttempt, ExamResponse  # noqa
from app.models.result import Result, Certificate  # noqa
from app.models.notification import Notification  # noqa
from app.models.log import AuditLog  # noqa
