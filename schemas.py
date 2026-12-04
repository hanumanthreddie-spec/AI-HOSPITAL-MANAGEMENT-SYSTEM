from pydantic import BaseModel, field_validator
from typing import Optional, Union
from datetime import date, datetime

class ConsultationBase(BaseModel):
    appointment_id: int
    patient_id: int
    doctor_id: int
    consultation_date: Union[date, datetime, str]
    chief_complaint: Optional[str] = None
    history_present: Optional[str] = None
    examination: Optional[str] = None
    diagnosis: Optional[str] = None
    diagnosis_code: Optional[str] = None
    treatment_plan: Optional[str] = None
    doctor_notes: Optional[str] = None
    follow_up_date: Optional[Union[date, datetime, str]] = None
    follow_up_notes: Optional[str] = None
    vitals_bp: Optional[str] = None
    vitals_pulse: Optional[int] = None
    vitals_temp: Optional[float] = None
    vitals_weight: Optional[float] = None
    vitals_height: Optional[float] = None
    vitals_spo2: Optional[int] = None
    status: str = "IN_PROGRESS"

    @field_validator("consultation_date", mode="before")
    def parse_consultation_date(cls, v):
        if isinstance(v, str):
            try:
                return datetime.fromisoformat(v).date()
            except Exception:
                return datetime.strptime(v[:10], "%Y-%m-%d").date()
        elif isinstance(v, datetime):
            return v.date()
        return v

    @field_validator("follow_up_date", mode="before")
    def parse_follow_up_date(cls, v):
        if v is None:
            return None
        if isinstance(v, str) and v.strip():
            try:
                return datetime.fromisoformat(v).date()
            except Exception:
                return datetime.strptime(v[:10], "%Y-%m-%d").date()
        elif isinstance(v, datetime):
            return v.date()
        return v

class ConsultationCreate(ConsultationBase):
    pass

class ConsultationUpdate(BaseModel):
    chief_complaint: Optional[str] = None
    history_present: Optional[str] = None
    examination: Optional[str] = None
    diagnosis: Optional[str] = None
    diagnosis_code: Optional[str] = None
    treatment_plan: Optional[str] = None
    doctor_notes: Optional[str] = None
    follow_up_date: Optional[date] = None
    follow_up_notes: Optional[str] = None
    vitals_bp: Optional[str] = None
    vitals_pulse: Optional[int] = None
    vitals_temp: Optional[float] = None
    vitals_weight: Optional[float] = None
    vitals_height: Optional[float] = None
    vitals_spo2: Optional[int] = None
    status: Optional[str] = None

from app.doctor.schemas import DoctorResponse
from app.patient.schemas import PatientResponse

class ConsultationResponse(ConsultationBase):
    id: int
    consultation_id: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    doctor: Optional[DoctorResponse] = None
    patient: Optional[PatientResponse] = None

    class Config:
        from_attributes = True

class MedicalRecordResponse(BaseModel):
    id: int
    patient_id: int
    consultation_id: Optional[int] = None
    record_type: str
    title: str
    description: Optional[str] = None
    record_date: date
    created_at: Optional[datetime] = None
    consultation: Optional[ConsultationResponse] = None

    class Config:
        from_attributes = True
