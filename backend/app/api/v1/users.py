from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api import deps
from app.core.exceptions import APIException
from app.crud.crud_user import crud_user
from app.models.user import User
from app.schemas.common import APIResponse
from app.schemas.user import UserResponse, UserUpdate

router = APIRouter()

@router.get("/", response_model=APIResponse[List[UserResponse]])
def read_users(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(deps.PermissionChecker(["Admin"]))
):
    """Retrieves all registered users. Restricted to Admins."""
    users = crud_user.get_multi(db, skip=skip, limit=limit)
    res = [UserResponse.model_validate(u) for u in users]
    return APIResponse(data=res)

@router.get("/{user_id}", response_model=APIResponse[UserResponse])
def read_user_by_id(
    user_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """Retrieves detailed user info by ID. Restricted to Admins or the requesting User."""
    if current_user.id != user_id and not current_user.is_superuser:
        user_roles = [r.name for r in current_user.roles]
        if "Admin" not in user_roles:
            raise APIException(
                status_code=status.HTTP_403_FORBIDDEN,
                message="Access denied",
                error_code="AUTH_FORBIDDEN"
            )
            
    user = crud_user.get(db, id=user_id)
    if not user:
        raise APIException(
            status_code=status.HTTP_404_NOT_FOUND,
            message="User not found",
            error_code="USER_NOT_FOUND"
        )
    return APIResponse(data=UserResponse.model_validate(user))

@router.put("/{user_id}", response_model=APIResponse[UserResponse])
def update_user_details(
    user_id: int,
    obj_in: UserUpdate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """Updates user information. Users can update themselves, Admins can update any user."""
    user = crud_user.get(db, id=user_id)
    if not user:
        raise APIException(
            status_code=status.HTTP_404_NOT_FOUND,
            message="User not found",
            error_code="USER_NOT_FOUND"
        )

    # Permission check
    is_admin = current_user.is_superuser or "Admin" in [r.name for r in current_user.roles]
    if current_user.id != user_id and not is_admin:
        raise APIException(
            status_code=status.HTTP_403_FORBIDDEN,
            message="Access denied",
            error_code="AUTH_FORBIDDEN"
        )

    # Prevent non-admin users from changing permissions or roles
    if not is_admin:
        obj_in.roles = None
        obj_in.is_active = None

    user = crud_user.update(db, db_obj=user, obj_in=obj_in)
    return APIResponse(data=UserResponse.model_validate(user), message="User updated successfully")

@router.delete("/{user_id}", response_model=APIResponse[UserResponse])
def delete_user(
    user_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin"]))
):
    """Deletes a user account from the system. Restricted to Admins."""
    user = crud_user.get(db, id=user_id)
    if not user:
        raise APIException(
            status_code=status.HTTP_404_NOT_FOUND,
            message="User not found",
            error_code="USER_NOT_FOUND"
        )
    crud_user.remove(db, id=user_id)
    return APIResponse(data=UserResponse.model_validate(user), message="User deleted successfully")
