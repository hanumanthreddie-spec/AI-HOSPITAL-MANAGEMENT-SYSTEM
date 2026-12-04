from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.common.schemas import ApiResponse
from app.common.deps import get_current_active_user, require_role
from app.common.exceptions import ResourceNotFoundException, ForbiddenException
from . import models, schemas
from app.auth.models import User

router = APIRouter(prefix="/patients", tags=["patients"])

def check_patient_access(patient_id: int, current_user: User, db: Session):
    roles = [r.name for r in current_user.roles]
    if "ROLE_ADMIN" in roles or "ROLE_DOCTOR" in roles:
        return True
    # If patient, ensure they own it
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient or patient.user_id != current_user.id:
        raise ForbiddenException("Access denied to this patient profile")
    return True

@router.get("", response_model=ApiResponse, dependencies=[Depends(require_role("ROLE_ADMIN", "ROLE_DOCTOR"))])
def get_patients(db: Session = Depends(get_db)):
    patients = db.query(models.Patient).all()
    return ApiResponse(data=[schemas.PatientResponse.model_validate(p) for p in patients])

@router.get("/me", response_model=ApiResponse)
def get_my_patient_profile(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    if not patient:
        raise ResourceNotFoundException("Patient profile not found")
    return ApiResponse(data=schemas.PatientResponse.model_validate(patient))

@router.get("/search", response_model=ApiResponse, dependencies=[Depends(require_role("ROLE_ADMIN", "ROLE_DOCTOR"))])
def search_patients(q: str, db: Session = Depends(get_db)):
    patients = db.query(models.Patient).join(User).filter(
        (User.first_name.ilike(f"%{q}%")) | 
        (User.last_name.ilike(f"%{q}%")) | 
        (models.Patient.patient_id.ilike(f"%{q}%"))
    ).all()
    return ApiResponse(data=[schemas.PatientResponse.model_validate(p) for p in patients])

@router.get("/{id}", response_model=ApiResponse)
def get_patient(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    check_patient_access(id, current_user, db)
    patient = db.query(models.Patient).filter(models.Patient.id == id).first()
    if not patient:
        raise ResourceNotFoundException("Patient not found")
    return ApiResponse(data=schemas.PatientResponse.model_validate(patient))

@router.put("/{id}", response_model=ApiResponse)
def update_patient(id: int, request: schemas.PatientUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    roles = [r.name for r in current_user.roles]
    if "ROLE_ADMIN" not in roles:
        check_patient_access(id, current_user, db)
        
    patient = db.query(models.Patient).filter(models.Patient.id == id).first()
    if not patient:
        raise ResourceNotFoundException("Patient not found")
        
    for key, value in request.model_dump(exclude_unset=True).items():
        setattr(patient, key, value)
    db.commit()
    db.refresh(patient)
    return ApiResponse(message="Patient updated", data=schemas.PatientResponse.model_validate(patient))

@router.delete("/{id}", response_model=ApiResponse, dependencies=[Depends(require_role("ROLE_ADMIN"))])
def delete_patient(id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == id).first()
    if not patient:
        raise ResourceNotFoundException("Patient not found")
    patient.status = "INACTIVE"
    db.commit()
    return ApiResponse(message="Patient deleted")

@router.post("/{id}/allergies", response_model=ApiResponse, dependencies=[Depends(require_role("ROLE_ADMIN", "ROLE_DOCTOR"))])
def add_allergy(id: int, request: schemas.PatientAllergyBase, db: Session = Depends(get_db)):
    allergy = models.PatientAllergy(**request.model_dump(), patient_id=id)
    db.add(allergy)
    db.commit()
    return ApiResponse(message="Allergy added")

@router.get("/{id}/allergies", response_model=ApiResponse)
def get_allergies(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    check_patient_access(id, current_user, db)
    allergies = db.query(models.PatientAllergy).filter(models.PatientAllergy.patient_id == id).all()
    return ApiResponse(data=[schemas.PatientAllergyResponse.model_validate(a) for a in allergies])

@router.delete("/{id}/allergies/{allergy_id}", response_model=ApiResponse, dependencies=[Depends(require_role("ROLE_ADMIN", "ROLE_DOCTOR"))])
def delete_allergy(id: int, allergy_id: int, db: Session = Depends(get_db)):
    allergy = db.query(models.PatientAllergy).filter(models.PatientAllergy.id == allergy_id, models.PatientAllergy.patient_id == id).first()
    if allergy:
        db.delete(allergy)
        db.commit()
    return ApiResponse(message="Allergy deleted")

@router.post("/{id}/emergency-contacts", response_model=ApiResponse)
def add_emergency_contact(id: int, request: schemas.EmergencyContactBase, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    check_patient_access(id, current_user, db)
    contact = models.EmergencyContact(**request.model_dump(), patient_id=id)
    db.add(contact)
    db.commit()
    return ApiResponse(message="Emergency contact added")

@router.get("/{id}/emergency-contacts", response_model=ApiResponse)
def get_emergency_contacts(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    check_patient_access(id, current_user, db)
    contacts = db.query(models.EmergencyContact).filter(models.EmergencyContact.patient_id == id).all()
    return ApiResponse(data=[schemas.EmergencyContactResponse.model_validate(c) for c in contacts])

@router.put("/{id}/insurance", response_model=ApiResponse)
def update_insurance(id: int, request: schemas.PatientInsuranceBase, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    check_patient_access(id, current_user, db)
    insurance = db.query(models.PatientInsurance).filter(models.PatientInsurance.patient_id == id).first()
    if insurance:
        for k, v in request.model_dump().items():
            setattr(insurance, k, v)
    else:
        insurance = models.PatientInsurance(**request.model_dump(), patient_id=id)
        db.add(insurance)
    db.commit()
    return ApiResponse(message="Insurance updated")

@router.get("/{id}/insurance", response_model=ApiResponse)
def get_insurance(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    check_patient_access(id, current_user, db)
    insurance = db.query(models.PatientInsurance).filter(models.PatientInsurance.patient_id == id).first()
    if not insurance:
        return ApiResponse(data=None)
    return ApiResponse(data=schemas.PatientInsuranceResponse.model_validate(insurance))
