from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.models import User
from app.common.responses import APIResponse
from app.modules.users.schemas import ProfileUpdateRequest, UserProfileResponse
from app.modules.users.services import UserService

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/me", response_model=UserProfileResponse)
def get_me(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    profile = UserService.get_user_profile(db, current_user.id)
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")
    return profile


@router.put("/me", response_model=UserProfileResponse)
def update_me(
    req: ProfileUpdateRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    profile = UserService.update_user_profile(db, current_user.id, req)
    return profile


@router.get("/", response_model=List[UserProfileResponse])
def get_users(
    skill: Optional[str] = None,
    availability: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    users = UserService.search_users(db, current_user_id=current_user.id, skill=skill, availability=availability)
    return users


@router.get("/{id}", response_model=UserProfileResponse)
def get_user_by_id(
    id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    profile = UserService.get_user_profile(db, id)
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    # Restrict viewing if profile is private or banned, unless requester is admin
    if not current_user.is_admin:
        if profile.is_banned:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="This user is banned")
        if not profile.is_public and profile.id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="This profile is private")
            
    return profile
