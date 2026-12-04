from fastapi import APIRouter, Depends, Body
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.common.schemas import ApiResponse
from app.common.deps import get_current_active_user
from . import schemas, service, models

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=ApiResponse)
def register(request: schemas.RegisterRequest, db: Session = Depends(get_db)):
    user = service.register_user(db, request)
    return ApiResponse(message="User registered successfully", data=schemas.UserResponse.model_validate(user))

@router.post("/login", response_model=ApiResponse)
def login(request: schemas.LoginRequest, db: Session = Depends(get_db)):
    auth_data = service.authenticate_user(db, request)
    return ApiResponse(message="Login successful", data=auth_data)

@router.post("/refresh-token", response_model=ApiResponse)
def refresh_token(request: schemas.RefreshTokenRequest, db: Session = Depends(get_db)):
    auth_data = service.refresh_tokens(db, request)
    return ApiResponse(message="Token refreshed", data=auth_data)

@router.post("/logout", response_model=ApiResponse)
def logout(request: schemas.RefreshTokenRequest, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_active_user)):
    service.logout_user(db, request.refresh_token)
    return ApiResponse(message="Logged out successfully")

@router.put("/change-password", response_model=ApiResponse)
def change_password(request: schemas.ChangePasswordRequest, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_active_user)):
    from app.core.security import verify_password, hash_password
    from app.common.exceptions import BusinessException
    if not verify_password(request.old_password, current_user.password_hash):
        raise BusinessException("Invalid old password")
    current_user.password_hash = hash_password(request.new_password)
    db.commit()
    return ApiResponse(message="Password changed successfully")

@router.get("/me", response_model=ApiResponse)
def get_me(current_user: models.User = Depends(get_current_active_user)):
    return ApiResponse(data=schemas.UserResponse.model_validate(current_user))

@router.put("/profile", response_model=ApiResponse)
def update_profile(request: schemas.ProfileUpdateRequest, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_active_user)):
    if request.first_name: current_user.first_name = request.first_name
    if request.last_name: current_user.last_name = request.last_name
    if request.phone: current_user.phone = request.phone
    if request.avatar_url: current_user.avatar_url = request.avatar_url
    db.commit()
    db.refresh(current_user)
    return ApiResponse(message="Profile updated", data=schemas.UserResponse.model_validate(current_user))
