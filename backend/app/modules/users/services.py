from sqlalchemy.orm import Session
from sqlalchemy import select, func, delete
from app.models import User, UserSkill, Rating
from app.modules.users.schemas import ProfileUpdateRequest, UserProfileResponse

class UserService:
    @staticmethod
    def get_user_profile(db: Session, user_id: int) -> UserProfileResponse | None:
        # Retrieve user
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return None

        # Fetch skills
        skills = db.query(UserSkill).filter(UserSkill.user_id == user_id).all()
        skills_offered = [s.skill_name for s in skills if s.skill_type == "offered"]
        skills_wanted = [s.skill_name for s in skills if s.skill_type == "wanted"]

        # Fetch average rating and count
        # reviewee_id is the user being rated
        rating_stats = db.query(
            func.avg(Rating.rating).label("avg_rating"),
            func.count(Rating.id).label("cnt_rating")
        ).filter(Rating.reviewee_id == user_id).first()

        avg_rating = float(round(rating_stats.avg_rating, 1)) if rating_stats and rating_stats.avg_rating is not None else 0.0
        ratings_count = rating_stats.cnt_rating if rating_stats and rating_stats.cnt_rating is not None else 0

        return UserProfileResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            name=user.name,
            location=user.location,
            bio=user.bio,
            availability=user.availability,
            is_public=user.is_public,
            is_admin=user.is_admin,
            is_banned=user.is_banned,
            skills_offered=skills_offered,
            skills_wanted=skills_wanted,
            average_rating=avg_rating,
            ratings_count=ratings_count
        )

    @staticmethod
    def update_user_profile(db: Session, user_id: int, data: ProfileUpdateRequest) -> UserProfileResponse:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise ValueError("User not found")

        # Update base fields
        if data.name is not None:
            user.name = data.name
        if data.location is not None:
            user.location = data.location
        if data.bio is not None:
            user.bio = data.bio
        if data.availability is not None:
            user.availability = data.availability
        if data.is_public is not None:
            user.is_public = data.is_public

        # Sync skills
        # 1. Delete existing skills
        db.query(UserSkill).filter(UserSkill.user_id == user_id).delete()

        # 2. Add new skills (trim whitespace and normalize casing/storage)
        skills_to_add = []
        for s in data.skills_offered:
            clean_s = s.strip()
            if clean_s:
                skills_to_add.append(UserSkill(user_id=user_id, skill_name=clean_s, skill_type="offered"))
        
        for s in data.skills_wanted:
            clean_s = s.strip()
            if clean_s:
                skills_to_add.append(UserSkill(user_id=user_id, skill_name=clean_s, skill_type="wanted"))

        if skills_to_add:
            db.add_all(skills_to_add)

        db.commit()
        db.refresh(user)

        return UserService.get_user_profile(db, user_id)

    @staticmethod
    def search_users(db: Session, current_user_id: int, skill: str = None, availability: str = None):
        # Base query: public users, not banned, not self
        query = db.query(User).filter(
            User.is_public == True,
            User.is_banned == False,
            User.id != current_user_id
        )

        if availability:
            query = query.filter(User.availability.ilike(f"%{availability}%"))

        users = query.all()
        results = []

        for u in users:
            # Fetch skills
            u_skills = db.query(UserSkill).filter(UserSkill.user_id == u.id).all()
            skills_offered = [s.skill_name for s in u_skills if s.skill_type == "offered"]
            skills_wanted = [s.skill_name for s in u_skills if s.skill_type == "wanted"]

            # Filter by skill if specified
            if skill:
                skill_clean = skill.strip().lower()
                offered_match = any(skill_clean in s.lower() for s in skills_offered)
                wanted_match = any(skill_clean in s.lower() for s in skills_wanted)
                if not (offered_match or wanted_match):
                    continue

            # Fetch average rating and count
            rating_stats = db.query(
                func.avg(Rating.rating).label("avg_rating"),
                func.count(Rating.id).label("cnt_rating")
            ).filter(Rating.reviewee_id == u.id).first()

            avg_rating = float(round(rating_stats.avg_rating, 1)) if rating_stats and rating_stats.avg_rating is not None else 0.0
            ratings_count = rating_stats.cnt_rating if rating_stats and rating_stats.cnt_rating is not None else 0

            results.append(UserProfileResponse(
                id=u.id,
                username=u.username,
                email=u.email,
                name=u.name,
                location=u.location,
                bio=u.bio,
                availability=u.availability,
                is_public=u.is_public,
                is_admin=u.is_admin,
                is_banned=u.is_banned,
                skills_offered=skills_offered,
                skills_wanted=skills_wanted,
                average_rating=avg_rating,
                ratings_count=ratings_count
            ))

        return results

