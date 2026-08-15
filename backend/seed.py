from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine, Base
from app.models import User, UserSkill
from app.modules.auth.services.password_service import PasswordService

def seed_data():
    # Ensure tables are created first
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Check if users already seeded
        existing_users = db.query(User).count()
        if existing_users > 0:
            print("Database already seeded.")
            return

        print("Seeding database with demo users...")
        # Create standard password hash
        password_hash = PasswordService.hash_password("Password@123")

        # 1. User: Sujal (Admin)
        sujal = User(
            username="sujal",
            email="sujal@example.com",
            password_hash=password_hash,
            is_verified=True,
            is_admin=True,
            is_banned=False,
            name="Sujal",
            location="Bangalore",
            bio="Fullstack Developer & Architect",
            availability="Weekends",
            is_public=True
        )
        db.add(sujal)
        db.flush() # get sujal.id

        # Sujal's skills
        sujal_skills = [
            UserSkill(user_id=sujal.id, skill_name="Java", skill_type="offered"),
            UserSkill(user_id=sujal.id, skill_name="DSA", skill_type="offered"),
            UserSkill(user_id=sujal.id, skill_name="React", skill_type="wanted"),
            UserSkill(user_id=sujal.id, skill_name="UI/UX", skill_type="wanted")
        ]
        db.add_all(sujal_skills)

        # 2. User: Rahul
        rahul = User(
            username="rahul",
            email="rahul@example.com",
            password_hash=password_hash,
            is_verified=True,
            is_admin=False,
            is_banned=False,
            name="Rahul Sharma",
            location="Pune",
            bio="Frontend enthusiast and designer",
            availability="Evenings",
            is_public=True
        )
        db.add(rahul)
        db.flush()

        rahul_skills = [
            UserSkill(user_id=rahul.id, skill_name="React", skill_type="offered"),
            UserSkill(user_id=rahul.id, skill_name="UI/UX", skill_type="offered"),
            UserSkill(user_id=rahul.id, skill_name="Java", skill_type="wanted")
        ]
        db.add_all(rahul_skills)

        # 3. User: Priya
        priya = User(
            username="priya",
            email="priya@example.com",
            password_hash=password_hash,
            is_verified=True,
            is_admin=False,
            is_banned=False,
            name="Priya Shah",
            location="Mumbai",
            bio="Data Science student",
            availability="Saturday and Sunday",
            is_public=True
        )
        db.add(priya)
        db.flush()

        priya_skills = [
            UserSkill(user_id=priya.id, skill_name="Python", skill_type="offered"),
            UserSkill(user_id=priya.id, skill_name="Machine Learning", skill_type="offered"),
            UserSkill(user_id=priya.id, skill_name="Java", skill_type="wanted"),
            UserSkill(user_id=priya.id, skill_name="DSA", skill_type="wanted")
        ]
        db.add_all(priya_skills)

        # 4. User: Ankit
        ankit = User(
            username="ankit",
            email="ankit@example.com",
            password_hash=password_hash,
            is_verified=True,
            is_admin=False,
            is_banned=False,
            name="Ankit",
            location="Delhi",
            bio="UI Designer",
            availability="Weekday evenings",
            is_public=True
        )
        db.add(ankit)
        db.flush()

        ankit_skills = [
            UserSkill(user_id=ankit.id, skill_name="UI/UX", skill_type="offered"),
            UserSkill(user_id=ankit.id, skill_name="Figma", skill_type="offered"),
            UserSkill(user_id=ankit.id, skill_name="React", skill_type="wanted")
        ]
        db.add_all(ankit_skills)

        db.commit()
        print("Demo data seeded successfully.")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
