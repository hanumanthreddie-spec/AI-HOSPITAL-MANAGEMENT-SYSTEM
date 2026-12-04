from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.common.schemas import ApiResponse
from app.common.deps import get_current_active_user, require_role
from app.common.exceptions import ResourceNotFoundException, BusinessException
from . import models, schemas

router = APIRouter(prefix="/departments", tags=["departments"])

@router.post("", response_model=ApiResponse, dependencies=[Depends(require_role("ROLE_ADMIN"))])
def create_department(request: schemas.DepartmentCreate, db: Session = Depends(get_db)):
    if db.query(models.Department).filter(models.Department.code == request.code).first():
        raise BusinessException("Department code already exists")
    dept = models.Department(**request.model_dump())
    db.add(dept)
    db.commit()
    db.refresh(dept)
    return ApiResponse(message="Department created", data=schemas.DepartmentResponse.model_validate(dept))

@router.get("", response_model=ApiResponse)
def get_departments(db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    depts = db.query(models.Department).filter(models.Department.is_active == True).all()
    return ApiResponse(data=[schemas.DepartmentResponse.model_validate(d) for d in depts])

@router.get("/{id}", response_model=ApiResponse)
def get_department(id: int, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    dept = db.query(models.Department).filter(models.Department.id == id).first()
    if not dept:
        raise ResourceNotFoundException("Department not found")
    return ApiResponse(data=schemas.DepartmentResponse.model_validate(dept))

@router.put("/{id}", response_model=ApiResponse, dependencies=[Depends(require_role("ROLE_ADMIN"))])
def update_department(id: int, request: schemas.DepartmentUpdate, db: Session = Depends(get_db)):
    dept = db.query(models.Department).filter(models.Department.id == id).first()
    if not dept:
        raise ResourceNotFoundException("Department not found")
    
    for key, value in request.model_dump().items():
        setattr(dept, key, value)
    
    db.commit()
    db.refresh(dept)
    return ApiResponse(message="Department updated", data=schemas.DepartmentResponse.model_validate(dept))

@router.delete("/{id}", response_model=ApiResponse, dependencies=[Depends(require_role("ROLE_ADMIN"))])
def delete_department(id: int, db: Session = Depends(get_db)):
    dept = db.query(models.Department).filter(models.Department.id == id).first()
    if not dept:
        raise ResourceNotFoundException("Department not found")
    dept.is_active = False
    db.commit()
    return ApiResponse(message="Department deleted")

@router.get("/{id}/doctors", response_model=ApiResponse)
def get_department_doctors(id: int, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    from app.doctor.models import Doctor
    from app.doctor.schemas import DoctorResponse
    doctors = db.query(Doctor).filter(Doctor.department_id == id, Doctor.status == 'ACTIVE').all()
    return ApiResponse(data=[DoctorResponse.model_validate(d) for d in doctors])
