from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime
from app.auth.schemas import UserResponse

class PatientAllergyBase(BaseModel):
    allergy: str
    severity: str
    notes: Optional[str] = None

class PatientAllergyResponse(PatientAllergyBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class EmergencyContactBase(BaseModel):
    name: str
    relationship: str
    phone: str
    email: Optional[str] = None
    is_primary: bool = False

class EmergencyContactResponse(EmergencyContactBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class PatientInsuranceBase(BaseModel):
    provider: str
    policy_number: str
    group_number: Optional[str] = None
    coverage_type: Optional[str] = None
    valid_from: Optional[date] = None
    valid_until: Optional[date] = None
    max_coverage: Optional[float] = None

class PatientInsuranceResponse(PatientInsuranceBase):
    id: int
    updated_at: datetime
    class Config:
        from_attributes = True

class PatientBase(BaseModel):
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    marital_status: Optional[str] = None
    occupation: Optional[str] = None
    address_line1: Optional[str] = None
    address_line2: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    country: Optional[str] = "India"
    notes: Optional[str] = None
    status: Optional[str] = "ACTIVE"

class PatientUpdate(PatientBase):
    pass

class PatientResponse(PatientBase):
    id: int
    patient_id: str
    user_id: int
    registration_date: Optional[date] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True
