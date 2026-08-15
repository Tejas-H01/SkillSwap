import datetime
from sqlalchemy import select, delete
from sqlalchemy.orm import Session
from app.models import User, OTPVerification

class AuthRepository:
    """
    Authentication Repository Layer for SkillSwap.
    """

    @staticmethod
    def get_user_by_id(db: Session, user_id: int) -> User | None:
        stmt = select(User).where(User.id == user_id)
        return db.execute(stmt).scalar_one_or_none()

    @staticmethod
    def get_user_by_email(db: Session, email: str) -> User | None:
        stmt = select(User).where(User.email == email)
        return db.execute(stmt).scalar_one_or_none()

    @staticmethod
    def get_user_by_username(db: Session, username: str) -> User | None:
        stmt = select(User).where(User.username == username)
        return db.execute(stmt).scalar_one_or_none()

    @staticmethod
    def create_user(db: Session, user: User) -> User:
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def update_user(db: Session, user: User) -> User:
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def get_active_otp(db: Session, user_id: int, purpose: str) -> OTPVerification | None:
        now = datetime.datetime.now(datetime.timezone.utc)
        stmt = select(OTPVerification).where(
            OTPVerification.user_id == user_id,
            OTPVerification.purpose == purpose,
            OTPVerification.expires_at > now
        )
        return db.execute(stmt).scalar_one_or_none()

    @staticmethod
    def get_any_otp_by_user_and_purpose(db: Session, user_id: int, purpose: str) -> OTPVerification | None:
        stmt = select(OTPVerification).where(
            OTPVerification.user_id == user_id,
            OTPVerification.purpose == purpose
        )
        return db.execute(stmt).scalar_one_or_none()

    @staticmethod
    def create_otp(db: Session, otp_record: OTPVerification) -> OTPVerification:
        db.add(otp_record)
        db.commit()
        db.refresh(otp_record)
        return otp_record

    @staticmethod
    def delete_otp(db: Session, otp_id: int) -> None:
        stmt = delete(OTPVerification).where(OTPVerification.id == otp_id)
        db.execute(stmt)
        db.commit()

    @staticmethod
    def delete_otps_by_user_and_purpose(db: Session, user_id: int, purpose: str) -> None:
        stmt = delete(OTPVerification).where(
            OTPVerification.user_id == user_id,
            OTPVerification.purpose == purpose
        )
        db.execute(stmt)
        db.commit()

    @staticmethod
    def delete_expired_otps(db: Session) -> None:
        now = datetime.datetime.now(datetime.timezone.utc)
        stmt = delete(OTPVerification).where(OTPVerification.expires_at <= now)
        db.execute(stmt)
        db.commit()
