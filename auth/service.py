from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from . import models, schemas
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token
from app.core.config import settings
from app.common.exceptions import BusinessException, UnauthorizedException

def register_user(db: Session, request: schemas.RegisterRequest) -> models.User:
    if db.query(models.User).filter(models.User.username == request.username).first():
        raise BusinessException("Username already exists")
    if db.query(models.User).filter(models.User.email == request.email).first():
        raise BusinessException("Email already exists")
        
    role = db.query(models.Role).filter(models.Role.name == request.role).first()
    if not role:
        role = models.Role(name=request.role, description=f"{request.role} role")
        db.add(role)
        db.commit()

    user = models.User(
        username=request.username,
        email=request.email,
        password_hash=hash_password(request.password),
        first_name=request.first_name,
        last_name=request.last_name,
        phone=request.phone
    )
    user.roles.append(role)
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # If role is patient, automatically create patient profile
    if request.role == "ROLE_PATIENT":
        from app.patient.models import Patient
        from app.common.utils import generate_patient_id
        patient = Patient(
            patient_id=generate_patient_id(db),
            user_id=user.id,
            registration_date=datetime.utcnow().date()
        )
        db.add(patient)
        db.commit()

    return user

def authenticate_user(db: Session, request: schemas.LoginRequest) -> schemas.AuthResponse:
    user = db.query(models.User).filter(models.User.username == request.username).first()
    if not user or not verify_password(request.password, user.password_hash):
        raise UnauthorizedException("Invalid username or password")
    if not user.is_active:
        raise UnauthorizedException("User is inactive")
        
    user.last_login_at = datetime.utcnow()
    db.commit()
    
    access_token = create_access_token(data={"sub": str(user.id)})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})
    
    rt_obj = models.RefreshToken(
        user_id=user.id,
        token=refresh_token,
        expires_at=datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    )
    db.add(rt_obj)
    db.commit()
    
    return schemas.AuthResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=user
    )

def refresh_tokens(db: Session, request: schemas.RefreshTokenRequest) -> schemas.AuthResponse:
    rt = db.query(models.RefreshToken).filter(models.RefreshToken.token == request.refresh_token, models.RefreshToken.is_revoked == False).first()
    if not rt or rt.expires_at < datetime.utcnow():
        raise UnauthorizedException("Invalid or expired refresh token")
        
    user = rt.user
    access_token = create_access_token(data={"sub": str(user.id)})
    new_refresh_token = create_refresh_token(data={"sub": str(user.id)})
    
    rt.is_revoked = True
    
    new_rt_obj = models.RefreshToken(
        user_id=user.id,
        token=new_refresh_token,
        expires_at=datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    )
    db.add(new_rt_obj)
    db.commit()
    
    return schemas.AuthResponse(
        access_token=access_token,
        refresh_token=new_refresh_token,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=user
    )

def logout_user(db: Session, refresh_token: str):
    rt = db.query(models.RefreshToken).filter(models.RefreshToken.token == refresh_token).first()
    if rt:
        rt.is_revoked = True
        db.commit()
