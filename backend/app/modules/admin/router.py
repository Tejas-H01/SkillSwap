from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_admin_user
from app.models import User
from app.common.responses import APIResponse
from app.modules.admin.schemas import AdminUserResponse, AdminSkillResponse, AdminBanRequest
from app.modules.admin.services import AdminService

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/users", response_model=List[AdminUserResponse])
def list_users(
    current_admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    users = AdminService.get_all_users(db)
    return users


@router.patch("/users/{id}/ban")
def ban_user(
    id: int,
    req: AdminBanRequest,
    current_admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    user = AdminService.toggle_user_ban(db, current_admin.id, id, req.is_banned)
    status_str = "banned" if req.is_banned else "unbanned"
    return APIResponse.success(
        message=f"User {user.username} has been successfully {status_str}."
    )


@router.get("/skills", response_model=List[AdminSkillResponse])
def list_skills(
    current_admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    skills = AdminService.get_all_skills(db)
    return skills


@router.delete("/skills/{id}")
def remove_skill(
    id: int,
    current_admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    AdminService.delete_skill(db, id)
    return APIResponse.success(
        message="Skill listing removed successfully by admin."
    )
