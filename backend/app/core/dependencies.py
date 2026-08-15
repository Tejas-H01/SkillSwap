from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.modules.auth.repositories import AuthRepository
from app.modules.auth.services.jwt_service import JWTService
from app.models import User
from app.modules.auth.exceptions import InvalidTokenException, UserNotFoundException, BannedUserException, UserNotVerifiedException, ForbiddenException

# OAuth2 password bearer scheme for token extraction
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    """
    FastAPI dependency to extract JWT token, validate it, and return the current authenticated user.
    """
    if not token:
        raise InvalidTokenException("Authentication token is missing.")
        
    payload = JWTService.verify_token(token)
    user_id_str = payload.get("sub")
    if not user_id_str:
        raise InvalidTokenException("Invalid token payload: user ID is missing.")
        
    try:
        user_id = int(user_id_str)
    except ValueError:
        raise InvalidTokenException("Invalid token payload: user ID must be an integer.")
        
    user = AuthRepository.get_user_by_id(db, user_id)
    if not user:
        raise UserNotFoundException("User not found.")
        
    if user.is_banned:
        raise BannedUserException()
        
    return user

def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """
    Dependency to ensure that the current authenticated user has verified their email.
    """
    if not current_user.is_verified:
        raise UserNotVerifiedException()
    return current_user

def get_admin_user(current_user: User = Depends(get_current_active_user)) -> User:
    """
    Dependency to ensure the current authenticated user has admin rights.
    """
    if not current_user.is_admin:
        raise ForbiddenException("Administrator rights required.")
    return current_user
