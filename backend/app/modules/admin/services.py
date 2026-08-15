from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models import User, UserSkill
from app.modules.admin.schemas import AdminUserResponse, AdminSkillResponse

class AdminService:
    @staticmethod
    def get_all_users(db: Session) -> list[User]:
        return db.query(User).order_by(User.id.asc()).all()

    @staticmethod
    def toggle_user_ban(db: Session, current_admin_id: int, target_user_id: int, is_banned: bool) -> User:
        if current_admin_id == target_user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot ban or unban yourself."
            )
        
        user = db.query(User).filter(User.id == target_user_id).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found."
            )

        user.is_banned = is_banned
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def get_all_skills(db: Session) -> list[AdminSkillResponse]:
        skills = db.query(UserSkill).order_by(UserSkill.id.asc()).all()
        results = []
        for s in skills:
            results.append(AdminSkillResponse(
                id=s.id,
                user_id=s.user_id,
                username=s.user.username,
                skill_name=s.skill_name,
                skill_type=s.skill_type
            ))
        return results

    @staticmethod
    def delete_skill(db: Session, skill_id: int) -> None:
        skill = db.query(UserSkill).filter(UserSkill.id == skill_id).first()
        if not skill:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Skill listing not found."
            )
        db.delete(skill)
        db.commit()
