import secrets
import hashlib

class OTPService:
    @staticmethod
    def generate_otp() -> str:
        return str(secrets.SystemRandom().randint(100000, 999999))

    @staticmethod
    def hash_otp(otp: str) -> str:
        return hashlib.sha256(otp.encode('utf-8')).hexdigest()

    @staticmethod
    def verify_otp(plain_otp: str, hashed_otp: str) -> bool:
        computed_hash = hashlib.sha256(plain_otp.encode('utf-8')).hexdigest()
        return secrets.compare_digest(computed_hash, hashed_otp)
