from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime
from app.core.database import get_db
from app.common.schemas import ApiResponse
from app.common.deps import get_current_active_user, require_role
from app.common.exceptions import ResourceNotFoundException, BusinessException
from app.common.utils import generate_consultation_id
from app.auth.models import User
from . import models, schemas
from app.appointment.models import Appointment

router = APIRouter(prefix="/consultations", tags=["consultations"])
record_router = APIRouter(prefix="/medical-records", tags=["medical-records"])

@router.post("", response_model=ApiResponse, dependencies=[Depends(require_role("ROLE_DOCTOR"))])
def create_consultation(request: schemas.ConsultationCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    cons = db.query(models.Consultation).filter(models.Consultation.appointment_id == request.appointment_id).first()
    appt = db.query(Appointment).filter(Appointment.id == request.appointment_id).first()
    if not appt: raise ResourceNotFoundException("Appointment not found")

    if cons:
        # Update existing
        for k, v in request.model_dump(exclude_unset=True).items():
            setattr(cons, k, v)
    else:
        cons = models.Consultation(**request.model_dump(), consultation_id=generate_consultation_id(db))
        db.add(cons)

    if request.status == "COMPLETED":
        appt.status = "COMPLETED"
        # Check if medical record already exists
        rec = db.query(models.MedicalRecord).filter(models.MedicalRecord.consultation_id == cons.id).first() if cons.id else None
        if not rec:
            rec = models.MedicalRecord(
                patient_id=cons.patient_id,
                consultation_id=cons.id,
                record_type="CONSULTATION",
                title=f"Consultation with Dr. on {cons.consultation_date}",
                description=cons.diagnosis or "Completed consultation",
                record_date=cons.consultation_date,
                created_by=current_user.id
            )
            db.add(rec)
    else:
        appt.status = "IN_PROGRESS"
    
    db.commit()
    db.refresh(cons)
    return ApiResponse(message="Consultation saved", data=schemas.ConsultationResponse.model_validate(cons))

@router.get("/{id}", response_model=ApiResponse)
def get_consultation(id: int, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    cons = db.query(models.Consultation).filter(models.Consultation.id == id).first()
    if not cons: raise ResourceNotFoundException("Consultation not found")
    return ApiResponse(data=schemas.ConsultationResponse.model_validate(cons))

@router.get("/by-appointment/{appointment_id}", response_model=ApiResponse)
def get_consultation_by_appointment(appointment_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    cons = db.query(models.Consultation).filter(models.Consultation.appointment_id == appointment_id).first()
    return ApiResponse(data=schemas.ConsultationResponse.model_validate(cons) if cons else None)

@router.put("/{id}", response_model=ApiResponse, dependencies=[Depends(require_role("ROLE_DOCTOR"))])
def update_consultation(id: int, request: schemas.ConsultationUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    cons = db.query(models.Consultation).filter(models.Consultation.id == id).first()
    if not cons: raise ResourceNotFoundException("Consultation not found")
    
    for k, v in request.model_dump(exclude_unset=True).items():
        setattr(cons, k, v)
        
    appt = db.query(Appointment).filter(Appointment.id == cons.appointment_id).first()
    if cons.status == "COMPLETED":
        if appt: appt.status = "COMPLETED"
        # Create medical record if not exists
        rec = db.query(models.MedicalRecord).filter(models.MedicalRecord.consultation_id == cons.id).first()
        if not rec:
            rec = models.MedicalRecord(
                patient_id=cons.patient_id,
                consultation_id=cons.id,
                record_type="CONSULTATION",
                title=f"Consultation with Dr. on {cons.consultation_date}",
                description=cons.diagnosis or "Completed consultation",
                record_date=cons.consultation_date,
                created_by=current_user.id
            )
            db.add(rec)
    elif cons.status == "IN_PROGRESS" and appt:
        appt.status = "IN_PROGRESS"

    db.commit()
    db.refresh(cons)
    return ApiResponse(message="Consultation updated", data=schemas.ConsultationResponse.model_validate(cons))

@router.get("/patient/{patient_id}", response_model=ApiResponse)
def get_patient_consultations(patient_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    cons = db.query(models.Consultation).filter(models.Consultation.patient_id == patient_id).all()
    return ApiResponse(data=[schemas.ConsultationResponse.model_validate(c) for c in cons])

@router.get("/doctor/{doctor_id}", response_model=ApiResponse)
def get_doctor_consultations(doctor_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    cons = db.query(models.Consultation).filter(models.Consultation.doctor_id == doctor_id).all()
    return ApiResponse(data=[schemas.ConsultationResponse.model_validate(c) for c in cons])

@record_router.get("/patient/{patient_id}", response_model=ApiResponse)
def get_medical_records(patient_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    recs = db.query(models.MedicalRecord).filter(models.MedicalRecord.patient_id == patient_id).order_by(models.MedicalRecord.record_date.desc()).all()
    return ApiResponse(data=[schemas.MedicalRecordResponse.model_validate(r) for r in recs])
