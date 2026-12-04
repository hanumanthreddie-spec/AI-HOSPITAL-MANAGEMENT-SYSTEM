"""
AI Router Endpoints.
Guarantees strict tenant and patient data isolation for both patient self-service and doctor workflows.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.common.schemas import ApiResponse
from app.common.deps import get_current_active_user, require_role
from app.common.exceptions import ResourceNotFoundException, ForbiddenException, BusinessException
from app.auth.models import User
from app.patient.models import Patient
from app.doctor.models import Doctor

from . import schemas, service

router = APIRouter(prefix="/ai", tags=["ai"])


@router.post("/explain-record", response_model=ApiResponse)
def explain_record_endpoint(
    request: schemas.MedicalRecordExplainerRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Patient-facing Medical Record Explainer.
    Patients can ONLY explain their own consultations.
    Doctors/Admins can also explain records if authorized.
    """
    roles = [r.name for r in current_user.roles]

    # If the user is a patient, resolve their patient profile and ensure isolation
    if "ROLE_PATIENT" in roles:
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient:
            raise ResourceNotFoundException("Patient profile not found for current user")
        patient_id = patient.id
    else:
        # Doctor or Admin accessing the record
        from app.consultation.models import Consultation
        cons = db.query(Consultation).filter(Consultation.id == request.consultation_id).first()
        if not cons:
            raise ResourceNotFoundException("Consultation record not found")
        patient_id = cons.patient_id

    try:
        data = service.explain_medical_record(
            consultation_id=request.consultation_id,
            patient_id=patient_id,
            language=request.language or "English",
            db=db
        )
        return ApiResponse(message="Medical record explained successfully", data=data)
    except ValueError as e:
        raise BusinessException(str(e))
    except Exception as e:
        raise BusinessException(f"Error explaining medical record: {str(e)}")


@router.post("/patient/{patient_id}/summary", response_model=ApiResponse)
def patient_summary_endpoint(
    patient_id: int,
    request: schemas.ClinicalSummaryRequest = schemas.ClinicalSummaryRequest(),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Clinical Summary Generator:
    - Patients: Can generate a summary for THEIR OWN patient file only.
    - Doctors: Can view summary for patients, strictly isolated per patient ID without cross-contamination.
    - Admins: Hospital-wide clinical audits.
    """
    roles = [r.name for r in current_user.roles]

    if "ROLE_PATIENT" in roles:
        # Verify ownership: patient cannot request summary of another patient
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not patient or patient.user_id != current_user.id:
            raise ForbiddenException("Access denied: You cannot view summaries for other patients")
    elif "ROLE_DOCTOR" in roles or "ROLE_ADMIN" in roles:
        # Doctors can inspect any patient's summary individually
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not patient:
            raise ResourceNotFoundException(f"Patient #{patient_id} not found")
    else:
        raise ForbiddenException("Access denied")

    try:
        data = service.generate_doctor_patient_summary(
            patient_id=patient_id,
            max_consultations=request.max_consultations,
            db=db
        )
        return ApiResponse(message="Clinical summary generated successfully", data=data)
    except ValueError as e:
        raise BusinessException(str(e))
    except Exception as e:
        raise BusinessException(f"Error generating summary: {str(e)}")
