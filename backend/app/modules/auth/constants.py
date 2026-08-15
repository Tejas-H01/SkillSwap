from enum import Enum

class UserRole(str, Enum):
    ADMIN = "admin"
    USER = "user"

class OTPPurpose(str, Enum):
    REGISTRATION = "REGISTRATION"
    LOGIN = "LOGIN"
    FORGOT_PASSWORD = "FORGOT_PASSWORD"
