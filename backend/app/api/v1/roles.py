from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api import deps
from app.core.exceptions import APIException
from app.models.user import Role, Permission
from app.schemas.common import APIResponse
from app.schemas.user import RoleResponse, RoleCreate, PermissionResponse

router = APIRouter()

@router.get("/", response_model=APIResponse[List[RoleResponse]])
def list_roles(
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.PermissionChecker(["Admin"]))
):
    """Retrieves all roles with permissions. Restricted to Admins."""
    roles = db.query(Role).all()
    res = [RoleResponse.model_validate(r) for r in roles]
    return APIResponse(data=res)

@router.post("/", response_model=APIResponse[RoleResponse])
def create_new_role(
    obj_in: RoleCreate,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.PermissionChecker(["Admin"]))
):
    """Creates a custom role and links permission IDs. Restricted to Admins."""
    existing_role = db.query(Role).filter(Role.name == obj_in.name).first()
    if existing_role:
        raise APIException(
            status_code=status.HTTP_400_BAD_REQUEST,
            message="Role name already exists",
            error_code="ROLE_EXISTS"
        )
        
    permissions = []
    if obj_in.permission_ids:
        permissions = db.query(Permission).filter(Permission.id.in_(obj_in.permission_ids)).all()
        
    new_role = Role(
        name=obj_in.name,
        description=obj_in.description,
        permissions=permissions
    )
    db.add(new_role)
    db.commit()
    db.refresh(new_role)
    
    return APIResponse(data=RoleResponse.model_validate(new_role), message="Role created successfully")

@router.get("/permissions", response_model=APIResponse[List[PermissionResponse]])
def list_permissions(
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.PermissionChecker(["Admin"]))
):
    """Retrieves all base permissions in the system. Restricted to Admins."""
    perms = db.query(Permission).all()
    res = [PermissionResponse.model_validate(p) for p in perms]
    return APIResponse(data=res)
