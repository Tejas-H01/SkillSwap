from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.modules.auth.services.email_service import EmailNotificationService
from app.modules.auth.services.auth_service import AuthService
from app.modules.auth.schemas import (
    UserRegisterRequest,
    UserLoginRequest,
    VerifyOTPRequest,
    ResendOTPRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    UserResponse
)
from app.common.responses import APIResponse
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

def get_notification_service() -> EmailNotificationService:
    return EmailNotificationService()

def get_auth_service(notifier: EmailNotificationService = Depends(get_notification_service)) -> AuthService:
    return AuthService(notifier)


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(
    req: UserRegisterRequest, 
    db: Session = Depends(get_db), 
    auth_service: AuthService = Depends(get_auth_service)
):
    user, message = auth_service.register_user(db, req)
    
    if "already exists but hasn't been verified" in message:
        from fastapi.responses import JSONResponse
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                "success": True,
                "message": message
            }
        )

    user_data = UserResponse.model_validate(user).model_dump()
    return APIResponse.success(
        message=message,
        data={"user": user_data},
        status_code=status.HTTP_201_CREATED
    )


@router.post("/verify-otp", status_code=status.HTTP_200_OK)
def verify_otp(
    req: VerifyOTPRequest, 
    db: Session = Depends(get_db), 
    auth_service: AuthService = Depends(get_auth_service)
):
    response_data = auth_service.verify_otp_code(db, req.email, req.purpose, req.otp)
    
    message = "OTP verification successful."
    if req.purpose.value == "REGISTRATION":
        message = "Email successfully verified. You can now login."
    elif req.purpose.value == "LOGIN":
        message = "Secure login successful."
        
    return APIResponse.success(
        message=message,
        data=response_data,
        status_code=status.HTTP_200_OK
    )


@router.post("/login", status_code=status.HTTP_200_OK)
def login(
    req: UserLoginRequest, 
    db: Session = Depends(get_db), 
    auth_service: AuthService = Depends(get_auth_service)
):
    result = auth_service.login_user(db, req.email, req.password)
    
    if result.get("requires_otp"):
        return APIResponse.success(
            message=result["message"],
            data={"requires_otp": True},
            status_code=status.HTTP_200_OK
        )
        
    return APIResponse.success(
        message="Login successful.",
        data={
            "requires_otp": False,
            "access_token": result["access_token"],
            "token_type": result["token_type"],
            "role": result["role"],
            "username": result["username"]
        },
        status_code=status.HTTP_200_OK
    )


@router.post("/resend-otp", status_code=status.HTTP_200_OK)
def resend_otp(
    req: ResendOTPRequest, 
    db: Session = Depends(get_db), 
    auth_service: AuthService = Depends(get_auth_service)
):
    message = auth_service.resend_otp_code(db, req.email, req.purpose)
    return APIResponse.success(
        message=message,
        status_code=status.HTTP_200_OK
    )


@router.post("/forgot-password", status_code=status.HTTP_200_OK)
def forgot_password(
    req: ForgotPasswordRequest, 
    db: Session = Depends(get_db), 
    auth_service: AuthService = Depends(get_auth_service)
):
    message = auth_service.trigger_forgot_password(db, req.email)
    return APIResponse.success(
        message=message,
        status_code=status.HTTP_200_OK
    )


@router.post("/reset-password", status_code=status.HTTP_200_OK)
def reset_password(
    req: ResetPasswordRequest, 
    db: Session = Depends(get_db), 
    auth_service: AuthService = Depends(get_auth_service)
):
    auth_service.reset_password(db, req)
    return APIResponse.success(
        message="Password updated successfully. You can now login with your new password.",
        status_code=status.HTTP_200_OK
    )


@router.get("/me", status_code=status.HTTP_200_OK)
def get_me(current_user: UserResponse = Depends(get_current_user)):
    user_data = UserResponse.model_validate(current_user).model_dump()
    return APIResponse.success(
        message="User profile retrieved successfully.",
        data={"user": user_data},
        status_code=status.HTTP_200_OK
    )
