from pydantic import BaseModel
from typing import Optional
from datetime import date, time, datetime
from app.patient.schemas import PatientResponse
from app.doctor.schemas import DoctorResponse
from app.department.schemas import DepartmentResponse

class AppointmentBase(BaseModel):
    patient_id: int
    doctor_id: int
    department_id: int
    appointment_date: date
    appointment_time: time
    end_time: time
    reason: str
    type: str = "IN_PERSON"
    notes: Optional[str] = None

class AppointmentCreate(AppointmentBase):
    pass

class AppointmentUpdate(BaseModel):
    appointment_date: Optional[date] = None
    appointment_time: Optional[time] = None
    end_time: Optional[time] = None
    reason: Optional[str] = None
    notes: Optional[str] = None

class AppointmentStatusUpdate(BaseModel):
    status: str
    cancelled_reason: Optional[str] = None

class AppointmentResponse(AppointmentBase):
    id: int
    appointment_id: str
    status: str
    cancelled_reason: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    patient: Optional[PatientResponse] = None
    doctor: Optional[DoctorResponse] = None
    department: Optional[DepartmentResponse] = None

    class Config:
        from_attributes = True

class AvailableSlot(BaseModel):
    start_time: time
    end_time: time
