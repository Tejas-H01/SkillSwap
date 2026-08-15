import datetime
import logging
from sqlalchemy.orm import Session

from app.modules.auth.repositories import AuthRepository
from app.modules.auth.services.password_service import PasswordService
from app.modules.auth.services.otp_service import OTPService
from app.modules.auth.services.jwt_service import JWTService
from app.common.interfaces import BaseNotificationService
from app.core.config import settings
from app.modules.auth.constants import OTPPurpose, UserRole
from app.models import User, OTPVerification
from app.modules.auth.validators import validate_password_strength
from app.modules.auth.exceptions import (
    UserAlreadyExistsException,
    InvalidCredentialsException,
    UserNotVerifiedException,
    UserNotFoundException,
    InvalidOTPException,
    OTPCooldownException,
    PasswordsDoNotMatchException,
    EmailSendFailedException,
    EmailAlreadyRegisteredException,
    LockedAccountException,
    BannedUserException
)

logger = logging.getLogger(__name__)

class AuthService:
    def __init__(self, notifier: BaseNotificationService):
        self.repo = AuthRepository()
        self.notifier = notifier

    def register_user(self, db: Session, req) -> tuple[User, str]:
        logger.info("Registration Started")

        if req.password != req.confirm_password:
            raise PasswordsDoNotMatchException()

        validate_password_strength(req.password)

        # Check if email already registered
        existing_user = self.repo.get_user_by_email(db, req.email)
        if existing_user:
            if existing_user.is_verified:
                raise EmailAlreadyRegisteredException()
            else:
                # User exists but not verified. Resend OTP.
                self.repo.delete_otps_by_user_and_purpose(db, existing_user.id, OTPPurpose.REGISTRATION.value)
                
                plain_otp = OTPService.generate_otp()
                otp_hash = OTPService.hash_otp(plain_otp)
                expires_at = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(
                    seconds=settings.OTP_EXPIRY
                )

                otp_record = OTPVerification(
                    user_id=existing_user.id,
                    purpose=OTPPurpose.REGISTRATION.value,
                    otp_hash=otp_hash,
                    expires_at=expires_at
                )
                self.repo.create_otp(db, otp_record)

                email_sent = self.notifier.send_registration_otp(
                    email=existing_user.email,
                    username=existing_user.username,
                    otp=plain_otp,
                    expires_in_seconds=settings.OTP_EXPIRY
                )

                if email_sent:
                    return existing_user, "Your account already exists but hasn't been verified. We've sent you a new verification code."
                else:
                    raise EmailSendFailedException()

        # Check username
        user_by_username = self.repo.get_user_by_username(db, req.username)
        if user_by_username and user_by_username.email != req.email:
            raise UserAlreadyExistsException("This username is already taken. Please choose a different one.")

        password_hash = PasswordService.hash_password(req.password)

        new_user = User(
            username=req.username,
            email=req.email,
            password_hash=password_hash,
            is_verified=False,
            is_admin=False, # default is not admin
            is_banned=False
        )
        user = self.repo.create_user(db, new_user)

        plain_otp = OTPService.generate_otp()
        otp_hash = OTPService.hash_otp(plain_otp)
        expires_at = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(
            seconds=settings.OTP_EXPIRY
        )

        otp_record = OTPVerification(
            user_id=user.id,
            purpose=OTPPurpose.REGISTRATION.value,
            otp_hash=otp_hash,
            expires_at=expires_at
        )
        self.repo.create_otp(db, otp_record)

        email_sent = self.notifier.send_registration_otp(
            email=user.email,
            username=user.username,
            otp=plain_otp,
            expires_in_seconds=settings.OTP_EXPIRY
        )

        if email_sent:
            return user, "Registration successful. Please check your email for the verification code."
        else:
            raise EmailSendFailedException()

    def verify_otp_code(self, db: Session, email: str, purpose: OTPPurpose, otp: str) -> dict:
        self.repo.delete_expired_otps(db)

        user = self.repo.get_user_by_email(db, email)
        if not user:
            raise UserNotFoundException("No user found with the provided email.")

        if user.is_banned:
            raise BannedUserException()

        otp_record = self.repo.get_active_otp(db, user.id, purpose.value)
        if not otp_record:
            raise InvalidOTPException()

        if not OTPService.verify_otp(otp, otp_record.otp_hash):
            raise InvalidOTPException()

        response_data = {}
        if purpose == OTPPurpose.REGISTRATION:
            user.is_verified = True
            self.repo.update_user(db, user)

        elif purpose == OTPPurpose.LOGIN:
            role_name = UserRole.ADMIN.value if user.is_admin else UserRole.USER.value
            access_token = JWTService.create_access_token(
                user_id=user.id,
                role=role_name
            )
            response_data = {
                "access_token": access_token,
                "token_type": "bearer",
                "role": role_name,
                "username": user.username
            }

        self.repo.delete_otp(db, otp_record.id)
        return response_data

    def login_user(self, db: Session, email: str, password: str) -> dict:
        user = self.repo.get_user_by_email(db, email)
        if not user:
            raise InvalidCredentialsException()

        if user.is_banned:
            raise BannedUserException()

        now = datetime.datetime.now(datetime.timezone.utc)
        if user.locked_until and user.locked_until > now:
            raise LockedAccountException(f"Account locked until {user.locked_until.strftime('%H:%M:%S UTC')}")

        if not PasswordService.verify_password(password, user.password_hash):
            user.failed_login_attempts += 1
            if user.failed_login_attempts >= 5:
                user.locked_until = now + datetime.timedelta(minutes=15)
            self.repo.update_user(db, user)
            raise InvalidCredentialsException()

        if not user.is_verified:
            raise UserNotVerifiedException()

        user.failed_login_attempts = 0
        user.locked_until = None
        self.repo.update_user(db, user)

        role_name = UserRole.ADMIN.value if user.is_admin else UserRole.USER.value

        if settings.ENABLE_LOGIN_OTP:
            self.repo.delete_otps_by_user_and_purpose(db, user.id, OTPPurpose.LOGIN.value)

            plain_otp = OTPService.generate_otp()
            otp_hash = OTPService.hash_otp(plain_otp)
            expires_at = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(
                seconds=settings.OTP_EXPIRY
            )

            otp_record = OTPVerification(
                user_id=user.id,
                purpose=OTPPurpose.LOGIN.value,
                otp_hash=otp_hash,
                expires_at=expires_at
            )
            self.repo.create_otp(db, otp_record)

            email_sent = self.notifier.send_login_otp(
                email=user.email,
                username=user.username,
                otp=plain_otp,
                expires_in_seconds=settings.OTP_EXPIRY
            )

            if not email_sent:
                raise EmailSendFailedException()

            return {
                "requires_otp": True,
                "message": "Verification code sent to email."
            }

        access_token = JWTService.create_access_token(
            user_id=user.id,
            role=role_name
        )
        
        return {
            "requires_otp": False,
            "access_token": access_token,
            "token_type": "bearer",
            "role": role_name,
            "username": user.username
        }

    def resend_otp_code(self, db: Session, email: str, purpose: OTPPurpose) -> str:
        self.repo.delete_expired_otps(db)

        user = self.repo.get_user_by_email(db, email)
        if not user:
            raise UserNotFoundException("No user found with the provided email.")

        if user.is_banned:
            raise BannedUserException()

        existing_otp = self.repo.get_any_otp_by_user_and_purpose(db, user.id, purpose.value)
        if existing_otp:
            now = datetime.datetime.now(datetime.timezone.utc)
            created_at = existing_otp.created_at
            if created_at.tzinfo is None:
                created_at = created_at.replace(tzinfo=datetime.timezone.utc)
            
            elapsed = (now - created_at).total_seconds()
            if elapsed < settings.RESEND_DELAY:
                raise OTPCooldownException(retry_after=int(settings.RESEND_DELAY - elapsed))

        self.repo.delete_otps_by_user_and_purpose(db, user.id, purpose.value)

        plain_otp = OTPService.generate_otp()
        otp_hash = OTPService.hash_otp(plain_otp)
        expires_at = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(
            seconds=settings.OTP_EXPIRY
        )

        otp_record = OTPVerification(
            user_id=user.id,
            purpose=purpose.value,
            otp_hash=otp_hash,
            expires_at=expires_at
        )
        self.repo.create_otp(db, otp_record)

        email_sent = False
        if purpose == OTPPurpose.REGISTRATION:
            email_sent = self.notifier.send_registration_otp(
                email=user.email,
                username=user.username,
                otp=plain_otp,
                expires_in_seconds=settings.OTP_EXPIRY
            )
        elif purpose == OTPPurpose.LOGIN:
            email_sent = self.notifier.send_login_otp(
                email=user.email,
                username=user.username,
                otp=plain_otp,
                expires_in_seconds=settings.OTP_EXPIRY
            )
        elif purpose == OTPPurpose.FORGOT_PASSWORD:
            email_sent = self.notifier.send_forgot_password_otp(
                email=user.email,
                username=user.username,
                otp=plain_otp,
                expires_in_seconds=settings.OTP_EXPIRY
            )

        if email_sent:
            return "Verification code has been resent to your email."
        else:
            raise EmailSendFailedException()

    def trigger_forgot_password(self, db: Session, email: str) -> str:
        user = self.repo.get_user_by_email(db, email)
        if not user:
            return "If the account exists, a password reset code has been sent."

        if user.is_banned:
            raise BannedUserException()

        self.repo.delete_otps_by_user_and_purpose(db, user.id, OTPPurpose.FORGOT_PASSWORD.value)

        plain_otp = OTPService.generate_otp()
        otp_hash = OTPService.hash_otp(plain_otp)
        expires_at = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(
            seconds=settings.OTP_EXPIRY
        )

        otp_record = OTPVerification(
            user_id=user.id,
            purpose=OTPPurpose.FORGOT_PASSWORD.value,
            otp_hash=otp_hash,
            expires_at=expires_at
        )
        self.repo.create_otp(db, otp_record)

        email_sent = self.notifier.send_forgot_password_otp(
            email=user.email,
            username=user.username,
            otp=plain_otp,
            expires_in_seconds=settings.OTP_EXPIRY
        )

        if email_sent:
            return "If the account exists, a password reset code has been sent."
        else:
            raise EmailSendFailedException()

    def reset_password(self, db: Session, req) -> None:
        if req.new_password != req.confirm_password:
            raise PasswordsDoNotMatchException()

        validate_password_strength(req.new_password)

        user = self.repo.get_user_by_email(db, req.email)
        if not user:
            raise UserNotFoundException("No user found with the provided email.")

        if user.is_banned:
            raise BannedUserException()

        otp_record = self.repo.get_active_otp(db, user.id, OTPPurpose.FORGOT_PASSWORD.value)
        if not otp_record:
            raise InvalidOTPException()

        if not OTPService.verify_otp(req.otp, otp_record.otp_hash):
            raise InvalidOTPException()

        user.password_hash = PasswordService.hash_password(req.new_password)
        self.repo.update_user(db, user)

        self.repo.delete_otp(db, otp_record.id)
