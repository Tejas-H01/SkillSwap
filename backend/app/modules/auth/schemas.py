from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from app.modules.auth.constants import OTPPurpose

class UserRegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=8)
    confirm_password: str

class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str

class VerifyOTPRequest(BaseModel):
    email: EmailStr
    purpose: OTPPurpose
    otp: str

class ResendOTPRequest(BaseModel):
    email: EmailStr
    purpose: OTPPurpose

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str
    new_password: str = Field(..., min_length=8)
    confirm_password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    name: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    availability: Optional[str] = None
    is_public: bool
    is_admin: bool
    is_banned: bool

    class Config:
        from_attributes = True
