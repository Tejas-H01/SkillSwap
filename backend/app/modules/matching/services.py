from sqlalchemy.orm import Session
from app.models import User, UserSkill
from app.modules.users.services import UserService
from app.modules.matching.schemas import MatchResponse

class MatchingService:
    @staticmethod
    def get_matches(db: Session, current_user_id: int) -> list[MatchResponse]:
        # Fetch current user's skills
        my_skills = db.query(UserSkill).filter(UserSkill.user_id == current_user_id).all()
        my_offered = {s.skill_name.strip().lower() for s in my_skills if s.skill_type == "offered"}
        my_wanted = {s.skill_name.strip().lower() for s in my_skills if s.skill_type == "wanted"}

        if not my_offered or not my_wanted:
            return []

        # Query all eligible other users (public, not banned, not self)
        other_users = db.query(User).filter(
            User.id != current_user_id,
            User.is_public == True,
            User.is_banned == False
        ).all()

        candidates = []
        for u in other_users:
            # Fetch user skills
            u_skills = db.query(UserSkill).filter(UserSkill.user_id == u.id).all()
            
            # Map clean lowercase name to original name
            their_offered_map = {s.skill_name.strip().lower(): s.skill_name for s in u_skills if s.skill_type == "offered"}
            their_wanted_map = {s.skill_name.strip().lower(): s.skill_name for s in u_skills if s.skill_type == "wanted"}

            # Calculate intersections using clean lowercase sets
            offered_intersection = their_offered_map.keys() & my_wanted
            wanted_intersection = their_wanted_map.keys() & my_offered

            if offered_intersection and wanted_intersection:
                # Retrieve original spelling from maps
                skills_they_teach_me = [their_offered_map[k] for k in offered_intersection]
                skills_i_teach_them = [their_wanted_map[k] for k in wanted_intersection]

                score = len(skills_they_teach_me) + len(skills_i_teach_them)

                # Fetch full profile response (ratings average, counts, etc.)
                profile = UserService.get_user_profile(db, u.id)

                candidates.append(MatchResponse(
                    user=profile,
                    match_score=score,
                    skills_they_teach_me=skills_they_teach_me,
                    skills_i_teach_them=skills_i_teach_them
                ))

        # Sort descending by score
        candidates.sort(key=lambda x: x.match_score, reverse=True)
        return candidates[:5]
