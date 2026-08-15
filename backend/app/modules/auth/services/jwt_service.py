import datetime
import jwt
from typing import Dict, Any
from app.core.config import settings
from app.modules.auth.exceptions import InvalidTokenException, TokenExpiredException

class JWTService:
    @staticmethod
    def create_access_token(user_id: int, role: str) -> str:
        expire = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )
        
        payload = {
            "sub": str(user_id),
            "role": role,
            "exp": int(expire.timestamp())
        }
        
        token = jwt.encode(
            payload, 
            settings.JWT_SECRET, 
            algorithm=settings.JWT_ALGORITHM
        )
        return token

    @staticmethod
    def verify_token(token: str) -> Dict[str, Any]:
        try:
            payload = jwt.decode(
                token, 
                settings.JWT_SECRET, 
                algorithms=[settings.JWT_ALGORITHM]
            )
            
            if not all(k in payload for k in ("sub", "role", "exp")):
                raise InvalidTokenException("Token payload is missing required claims.")
                
            return payload
            
        except jwt.ExpiredSignatureError:
            raise TokenExpiredException()
        except jwt.InvalidTokenError:
            raise InvalidTokenException()
        except Exception:
            raise InvalidTokenException("Failed to decode token.")
