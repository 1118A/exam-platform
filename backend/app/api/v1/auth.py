from datetime import timedelta
from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.api import deps
from app.core import security
from app.core.config import settings
from app.core.exceptions import APIException
from app.crud.crud_user import crud_user
from app.models.user import User, Role
from app.schemas.auth import Token, LoginRequest, RefreshRequest
from app.schemas.common import APIResponse
from app.schemas.user import UserCreate, UserResponse

router = APIRouter()

@router.post("/register", response_model=APIResponse[UserResponse], status_code=status.HTTP_201_CREATED)
def register_user(obj_in: UserCreate, db: Session = Depends(deps.get_db)):
    """Registers a new user (defaults to Student role)."""
    user_exists = crud_user.get_by_email(db, email=obj_in.email)
    if user_exists:
        raise APIException(
            status_code=status.HTTP_400_BAD_REQUEST,
            message="Email already registered",
            error_code="AUTH_EMAIL_EXISTS"
        )
        
    username_exists = crud_user.get_by_username(db, username=obj_in.username)
    if username_exists:
        raise APIException(
            status_code=status.HTTP_400_BAD_REQUEST,
            message="Username already taken",
            error_code="AUTH_USERNAME_EXISTS"
        )
        
    # Check roles exist in DB, create if missing (e.g. Student, Teacher, Admin)
    for r_name in obj_in.roles:
        role = db.query(Role).filter(Role.name == r_name).first()
        if not role:
            role = Role(name=r_name, description=f"{r_name} role")
            db.add(role)
            db.commit()

    user = crud_user.create(db, obj_in=obj_in)
    return APIResponse(data=UserResponse.model_validate(user), message="Registration successful")

@router.post("/login", response_model=APIResponse[Token])
def login_json(obj_in: LoginRequest, db: Session = Depends(deps.get_db)):
    """Login with JSON payload."""
    user = crud_user.authenticate(db, email=obj_in.email, password=obj_in.password)
    if not user:
        raise APIException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            message="Incorrect email or password",
            error_code="AUTH_BAD_CREDENTIALS"
        )
    elif not user.is_active:
        raise APIException(
            status_code=status.HTTP_400_BAD_REQUEST,
            message="Inactive user account",
            error_code="USER_INACTIVE"
        )
        
    access_token = security.create_access_token(user.id)
    refresh_token = security.create_refresh_token(user.id)
    
    return APIResponse(
        data=Token(access_token=access_token, refresh_token=refresh_token),
        message="Login successful"
    )

@router.post("/login/form", response_model=Token)
def login_form(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(deps.get_db)):
    """Login using OAuth2 form data (for Swagger UI integration)."""
    # Note: Swagger password input field maps username to email for OAuth2PasswordRequestForm
    user = crud_user.authenticate(db, email=form_data.username, password=form_data.password)
    if not user:
        raise APIException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            message="Incorrect email or password",
            error_code="AUTH_BAD_CREDENTIALS"
        )
    access_token = security.create_access_token(user.id)
    refresh_token = security.create_refresh_token(user.id)
    return Token(access_token=access_token, refresh_token=refresh_token)

@router.post("/refresh", response_model=APIResponse[Token])
def refresh_token(obj_in: RefreshRequest, db: Session = Depends(deps.get_db)):
    """Refreshes the access token using a valid refresh token."""
    payload = security.decode_token(obj_in.refresh_token)
    user_id = payload.get("sub")
    t_type = payload.get("type")
    
    if not user_id or t_type != "refresh":
        raise APIException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            message="Invalid refresh token",
            error_code="AUTH_INVALID_REFRESH"
        )
        
    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user or not user.is_active:
        raise APIException(
            status_code=status.HTTP_400_BAD_REQUEST,
            message="Inactive or invalid user",
            error_code="USER_INVALID"
        )
        
    access_token = security.create_access_token(user.id)
    # Generate new refresh token to prevent session timeout (sliding window)
    new_refresh = security.create_refresh_token(user.id)
    
    return APIResponse(
        data=Token(access_token=access_token, refresh_token=new_refresh),
        message="Token refreshed"
    )

@router.get("/me", response_model=APIResponse[UserResponse])
def get_current_user_profile(current_user: User = Depends(deps.get_current_user)):
    """Retrieves the profile details of the currently authenticated user."""
    return APIResponse(data=UserResponse.model_validate(current_user))
