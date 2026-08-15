import os
import datetime
import smtplib
import socket
import ssl
import logging
import traceback
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from jinja2 import Environment, FileSystemLoader

from app.common.interfaces import BaseNotificationService
from app.core.config import settings

logger = logging.getLogger(__name__)

class EmailNotificationService(BaseNotificationService):
    def __init__(self):
        # Locate templates folder: email_service.py is at
        # backend/app/modules/auth/services/email_service.py
        # 5 dirname calls up: services -> auth -> modules -> app -> backend
        base_dir = os.path.dirname(
            os.path.dirname(
                os.path.dirname(
                    os.path.dirname(
                        os.path.dirname(os.path.abspath(__file__))
                    )
                )
            )
        )
        templates_dir = os.path.join(base_dir, "templates")
        
        # Configure Jinja2 environment to load from templates path
        self.jinja_env = Environment(loader=FileSystemLoader(templates_dir))

    def _send_email(self, recipient_email: str, subject: str, html_content: str, raw_otp_for_dev: str = None) -> bool:
        # If SMTP_EMAIL or SMTP_PASSWORD is not set (None or empty string),
        # log the OTP to stdout for local development instead of sending email
        smtp_ready = bool(settings.SMTP_EMAIL and settings.SMTP_EMAIL.strip() and
                         settings.SMTP_PASSWORD and settings.SMTP_PASSWORD.strip())
        if not smtp_ready:
            print("\n" + "="*50)
            print(f"DEVELOPMENT MOCK EMAIL TO: {recipient_email}")
            print(f"SUBJECT: {subject}")
            print(f"OTP CODE: {raw_otp_for_dev}")
            print("="*50 + "\n")
            logger.warning(f"SMTP Configuration is missing. Mocked email to {recipient_email} with OTP: {raw_otp_for_dev}")
            return True

        logger.info("Email Sending Started")
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = settings.SMTP_EMAIL
            msg["To"] = recipient_email

            part = MIMEText(html_content, "html")
            msg.attach(part)

            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                server.set_debuglevel(1)
                server.starttls()
                server.login(settings.SMTP_EMAIL, settings.SMTP_PASSWORD)
                server.sendmail(settings.SMTP_EMAIL, recipient_email, msg.as_string())
                logger.info("Email Sent Successfully")

            return True

        except Exception as e:
            logger.error(f"Unexpected SMTP error: {str(e)}")
            traceback.print_exc()
            # In case SMTP fails, still fallback to printing for easy local debugging
            print("\n" + "="*50)
            print(f"FALLBACK MOCK EMAIL TO: {recipient_email}")
            print(f"SUBJECT: {subject}")
            print(f"OTP CODE: {raw_otp_for_dev}")
            print("="*50 + "\n")
            return True


    def send_registration_otp(self, email: str, username: str, otp: str, expires_in_seconds: int) -> bool:
        try:
            template = self.jinja_env.get_template("registration.html")
            html_content = template.render(
                project_name=settings.PROJECT_NAME,
                username=username,
                otp=otp,
                expiry_minutes=expires_in_seconds // 60,
                year=datetime.datetime.now().year
            )
            subject = f"[{settings.PROJECT_NAME}] Verify Your Email Address"
            return self._send_email(email, subject, html_content, raw_otp_for_dev=otp)
        except Exception as e:
            logger.error(f"[EMAIL] Jinja template rendering error for registration: {str(e)}")
            return self._send_email(email, f"Verify Your Email", f"OTP: {otp}", raw_otp_for_dev=otp)

    def send_login_otp(self, email: str, username: str, otp: str, expires_in_seconds: int) -> bool:
        try:
            template = self.jinja_env.get_template("login.html")
            html_content = template.render(
                project_name=settings.PROJECT_NAME,
                username=username,
                otp=otp,
                expiry_minutes=expires_in_seconds // 60,
                year=datetime.datetime.now().year
            )
            subject = f"[{settings.PROJECT_NAME}] Secure Login Verification Code"
            return self._send_email(email, subject, html_content, raw_otp_for_dev=otp)
        except Exception as e:
            logger.error(f"[EMAIL] Jinja template rendering error for login: {str(e)}")
            return self._send_email(email, f"Login OTP", f"OTP: {otp}", raw_otp_for_dev=otp)

    def send_forgot_password_otp(self, email: str, username: str, otp: str, expires_in_seconds: int) -> bool:
        try:
            template = self.jinja_env.get_template("forgot_password.html")
            html_content = template.render(
                project_name=settings.PROJECT_NAME,
                username=username,
                otp=otp,
                expiry_minutes=expires_in_seconds // 60,
                year=datetime.datetime.now().year
            )
            subject = f"[{settings.PROJECT_NAME}] Password Reset Code"
            return self._send_email(email, subject, html_content, raw_otp_for_dev=otp)
        except Exception as e:
            logger.error(f"[EMAIL] Jinja template rendering error for forgot password: {str(e)}")
            return self._send_email(email, f"Password Reset Code", f"OTP: {otp}", raw_otp_for_dev=otp)
