from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api import deps
from app.core.exceptions import APIException
from app.crud.crud_notification import crud_notification
from app.models.user import User
from app.schemas.common import APIResponse
from app.schemas.notification import NotificationResponse, NotificationUpdate

router = APIRouter()

@router.get("/", response_model=APIResponse[List[NotificationResponse]])
def get_user_notifications(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
    skip: int = 0,
    limit: int = 100
):
    """Retrieves all notifications belonging to the logged-in user."""
    notifications = crud_notification.get_all_by_user(db, user_id=current_user.id, skip=skip, limit=limit)
    return APIResponse(data=[NotificationResponse.model_validate(n) for n in notifications])

@router.put("/{notification_id}", response_model=APIResponse[NotificationResponse])
def update_notification_status(
    notification_id: int,
    obj_in: NotificationUpdate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """Marks a notification as read or unread."""
    notification = crud_notification.get(db, id=notification_id)
    if not notification or notification.user_id != current_user.id:
        raise APIException(status_code=404, message="Notification not found", error_code="NOTIFICATION_NOT_FOUND")

    notification = crud_notification.update(db, db_obj=notification, obj_in=obj_in)
    return APIResponse(data=NotificationResponse.model_validate(notification), message="Notification status updated")
