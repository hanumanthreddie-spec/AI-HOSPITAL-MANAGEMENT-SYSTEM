from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.common.schemas import ApiResponse
from app.common.deps import get_current_active_user, require_role
from app.common.exceptions import ResourceNotFoundException, BusinessException, ForbiddenException
from app.common.utils import generate_doctor_id
from app.core.security import hash_password
from app.auth.models import User, Role
from . import models, schemas

router = APIRouter(prefix="/doctors", tags=["doctors"])

def check_doctor_access(doctor_id: int, current_user: User, db: Session):
    roles = [r.name for r in current_user.roles]
    if "ROLE_ADMIN" in roles:
        return True
    doc = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doc or doc.user_id != current_user.id:
        raise ForbiddenException("Access denied")
    return True

@router.post("", response_model=ApiResponse, dependencies=[Depends(require_role("ROLE_ADMIN"))])
def create_doctor(request: schemas.DoctorCreate, db: Session = Depends(get_db)):
    if db.query(models.Doctor).filter(models.Doctor.license_number == request.license_number).first():
        raise BusinessException("License number already exists")
    
    # Create user first
    if db.query(User).filter(User.username == request.username).first():
        raise BusinessException("Username exists")
    if db.query(User).filter(User.email == request.email).first():
        raise BusinessException("Email exists")
        
    role = db.query(Role).filter(Role.name == "ROLE_DOCTOR").first()
    if not role:
        role = Role(name="ROLE_DOCTOR", description="Doctor role")
        db.add(role)
        db.commit()
        
    user = User(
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
    
    # Create doctor
    doc_data = request.model_dump(exclude={"username", "email", "password", "first_name", "last_name", "phone"})
    doctor = models.Doctor(**doc_data, user_id=user.id, doctor_id=generate_doctor_id(db))
    db.add(doctor)
    db.commit()
    db.refresh(doctor)
    return ApiResponse(message="Doctor created", data=schemas.DoctorResponse.model_validate(doctor))

@router.get("", response_model=ApiResponse)
def get_doctors(db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    doctors = db.query(models.Doctor).filter(models.Doctor.status == "ACTIVE").all()
    return ApiResponse(data=[schemas.DoctorResponse.model_validate(d) for d in doctors])

@router.get("/search", response_model=ApiResponse)
def search_doctors(q: str, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    doctors = db.query(models.Doctor).join(User).filter(
        (User.first_name.ilike(f"%{q}%")) | 
        (User.last_name.ilike(f"%{q}%")) | 
        (models.Doctor.specialization.ilike(f"%{q}%"))
    ).all()
    return ApiResponse(data=[schemas.DoctorResponse.model_validate(d) for d in doctors])

@router.get("/{id}", response_model=ApiResponse)
def get_doctor(id: int, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == id).first()
    if not doctor:
        raise ResourceNotFoundException("Doctor not found")
    return ApiResponse(data=schemas.DoctorResponse.model_validate(doctor))

@router.put("/{id}", response_model=ApiResponse)
def update_doctor(id: int, request: schemas.DoctorUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    check_doctor_access(id, current_user, db)
    doctor = db.query(models.Doctor).filter(models.Doctor.id == id).first()
    if not doctor:
        raise ResourceNotFoundException("Doctor not found")
        
    for k, v in request.model_dump(exclude_unset=True).items():
        setattr(doctor, k, v)
    db.commit()
    db.refresh(doctor)
    return ApiResponse(message="Doctor updated", data=schemas.DoctorResponse.model_validate(doctor))

@router.delete("/{id}", response_model=ApiResponse, dependencies=[Depends(require_role("ROLE_ADMIN"))])
def delete_doctor(id: int, db: Session = Depends(get_db)):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == id).first()
    if not doctor:
        raise ResourceNotFoundException("Doctor not found")
    doctor.status = "INACTIVE"
    db.commit()
    return ApiResponse(message="Doctor deleted")

@router.get("/{id}/availability", response_model=ApiResponse)
def get_availability(id: int, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    av = db.query(models.DoctorAvailability).filter(models.DoctorAvailability.doctor_id == id).all()
    return ApiResponse(data=[schemas.DoctorAvailabilityResponse.model_validate(a) for a in av])

@router.put("/{id}/availability", response_model=ApiResponse)
def update_availability(id: int, request: list[schemas.DoctorAvailabilityBase], db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    check_doctor_access(id, current_user, db)
    # Clear old
    db.query(models.DoctorAvailability).filter(models.DoctorAvailability.doctor_id == id).delete()
    # Add new
    for a in request:
        nav = models.DoctorAvailability(**a.model_dump(), doctor_id=id)
        db.add(nav)
    db.commit()
    return ApiResponse(message="Availability updated")

@router.get("/department/{dept_id}", response_model=ApiResponse)
def get_doctors_by_dept(dept_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    doctors = db.query(models.Doctor).filter(models.Doctor.department_id == dept_id, models.Doctor.status == "ACTIVE").all()
    return ApiResponse(data=[schemas.DoctorResponse.model_validate(d) for d in doctors])
