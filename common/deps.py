from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import decode_token
from app.common.exceptions import UnauthorizedException, ForbiddenException
from app.auth.models import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    payload = decode_token(token)
    if not payload:
        raise UnauthorizedException("Invalid token or expired")
    
    user_id = payload.get("sub")
    if not user_id:
        raise UnauthorizedException("Invalid token payload")
        
    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise UnauthorizedException("User not found")
        
    return user

def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_active:
        raise UnauthorizedException("Inactive user")
    return current_user

def require_role(*roles: str):
    def role_checker(current_user: User = Depends(get_current_active_user)):
        user_roles = [r.name for r in current_user.roles]
        if not any(role in user_roles for role in roles):
            raise ForbiddenException("You do not have enough permissions")
        return current_user
    return role_checker
