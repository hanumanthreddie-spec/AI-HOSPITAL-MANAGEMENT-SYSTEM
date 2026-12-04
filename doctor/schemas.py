from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, time
from app.auth.schemas import UserResponse
from app.department.schemas import DepartmentResponse

class DoctorAvailabilityBase(BaseModel):
    day_of_week: str
    start_time: time
    end_time: time
    max_patients: int = 20
    is_active: bool = True

class DoctorAvailabilityResponse(DoctorAvailabilityBase):
    id: int
    class Config:
        from_attributes = True

class DoctorBase(BaseModel):
    department_id: int
    specialization: str
    qualification: Optional[str] = None
    experience_years: int = 0
    license_number: str
    consultation_fee: float
    bio: Optional[str] = None
    status: str = "ACTIVE"

class DoctorCreate(DoctorBase):
    username: str
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    phone: Optional[str] = None

class DoctorUpdate(DoctorBase):
    pass

class DoctorResponse(DoctorBase):
    id: int
    doctor_id: str
    user_id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    user: Optional[UserResponse] = None
    department: Optional[DepartmentResponse] = None

    class Config:
        from_attributes = True
