from typing import Generator, List
from fastapi import Depends, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import SessionLocal, get_db
from app.core.exceptions import APIException
from app.core.security import ALGORITHM
from app.models.user import User

reusable_oauth2 = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login/form"
)

def get_current_user(
    db: Session = Depends(get_db), token: str = Depends(reusable_oauth2)
) -> User:
    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[ALGORITHM]
        )
        user_id: str = payload.get("sub")
        token_type: str = payload.get("type")
        if user_id is None or token_type != "access":
            raise APIException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                message="Could not validate credentials",
                error_code="AUTH_INVALID_TOKEN"
            )
    except JWTError:
        raise APIException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            message="Could not validate credentials",
            error_code="AUTH_INVALID_TOKEN"
        )
    
    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise APIException(
            status_code=status.HTTP_404_NOT_FOUND,
            message="User not found",
            error_code="USER_NOT_FOUND"
        )
    if not user.is_active:
        raise APIException(
            status_code=status.HTTP_400_BAD_REQUEST,
            message="Inactive user",
            error_code="USER_INACTIVE"
        )
    return user

class PermissionChecker:
    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    def __call__(self, current_user: User = Depends(get_current_user)) -> User:
        if current_user.is_superuser:
            return current_user
            
        user_roles = [r.name for r in current_user.roles]
        if not any(role in self.allowed_roles for role in user_roles):
            raise APIException(
                status_code=status.HTTP_403_FORBIDDEN,
                message="Not enough permissions",
                error_code="AUTH_FORBIDDEN"
            )
        return current_user
