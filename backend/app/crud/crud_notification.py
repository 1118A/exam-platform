from typing import List, Optional, Any
from sqlalchemy.orm import Session
from app.crud.base import CRUDBase
from app.models.notification import Notification

class CRUDNotification(CRUDBase[Notification, Any, Any]):
    def create_notification(
        self, db: Session, *, user_id: int, title: str, message: str, type: str = "general"
    ) -> Notification:
        db_obj = Notification(
            user_id=user_id,
            title=title,
            message=message,
            type=type,
            is_read=False
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def get_unread_by_user(self, db: Session, *, user_id: int) -> List[Notification]:
        return db.query(Notification).filter(
            Notification.user_id == user_id,
            Notification.is_read == False
        ).order_by(Notification.created_at.desc()).all()

    def get_all_by_user(
        self, db: Session, *, user_id: int, skip: int = 0, limit: int = 100
    ) -> List[Notification]:
        return db.query(Notification).filter(
            Notification.user_id == user_id
        ).order_by(Notification.created_at.desc()).offset(skip).limit(limit).all()

crud_notification = CRUDNotification(Notification)
