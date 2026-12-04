from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class RoleResponse(BaseModel):
    name: str

    class Config:
        from_attributes = True

class UserResponse(BaseModel):
    id: int
    uuid: str
    username: str
    email: str
    first_name: str
    last_name: str
    phone: Optional[str]
    roles: List[RoleResponse]
    is_active: bool

    class Config:
        from_attributes = True

class RegisterRequest(BaseModel):
    username: str
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    phone: Optional[str] = None
    role: Optional[str] = "ROLE_PATIENT"

class LoginRequest(BaseModel):
    username: str
    password: str

class AuthResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse

class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str

class ProfileUpdateRequest(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None

class RefreshTokenRequest(BaseModel):
    refresh_token: str
