from fastapi import APIRouter
from . import auth, users, roles, curriculum, questions, exams, attempts, results, notifications, analytics, pdf

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["User Management"])
api_router.include_router(roles.router, prefix="/roles", tags=["Role & Permission Management"])
api_router.include_router(curriculum.router, prefix="/curriculum", tags=["Curriculum Management"])
api_router.include_router(questions.router, prefix="/questions", tags=["Question Bank"])
api_router.include_router(exams.router, prefix="/exams", tags=["Exam Management"])
api_router.include_router(attempts.router, prefix="/attempts", tags=["Exam Taking (Attempts)"])
api_router.include_router(results.router, prefix="/results", tags=["Results & Certificates"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["In-App Notifications"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Dashboard Analytics"])
api_router.include_router(pdf.router, prefix="/pdf", tags=["PDF Processing & RAG Ingestion"])
