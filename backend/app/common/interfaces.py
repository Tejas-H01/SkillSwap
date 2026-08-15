from abc import ABC, abstractmethod

class BaseNotificationService(ABC):
    """
    Abstract interface for notification providers (Dependency Inversion Principle).
    """

    @abstractmethod
    def send_registration_otp(self, email: str, username: str, otp: str, expires_in_seconds: int) -> bool:
        pass

    @abstractmethod
    def send_login_otp(self, email: str, username: str, otp: str, expires_in_seconds: int) -> bool:
        pass

    @abstractmethod
    def send_forgot_password_otp(self, email: str, username: str, otp: str, expires_in_seconds: int) -> bool:
        pass
