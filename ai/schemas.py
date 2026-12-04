"""
Pydantic Schemas for AI Operations.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class MedicalRecordExplainerRequest(BaseModel):
    consultation_id: int = Field(
        ...,
        description="The consultation/record ID to explain"
    )
    language: Optional[str] = Field(
        default="English",
        description="Preferred language for explanation (e.g. English, Hindi, Spanish)"
    )


class MedicalRecordExplainerResponse(BaseModel):
    consultation_id: int
    doctor_name: str
    consultation_date: str
    original_diagnosis: Optional[str] = None
    simple_diagnosis_explanation: str
    prescriptions_explanation: List[str]
    vitals_summary: Optional[str] = None
    lifestyle_and_diet_tips: List[str]
    next_steps_and_warnings: str
    full_explanation: str
    generated_at: datetime = Field(default_factory=datetime.utcnow)


class ClinicalSummaryRequest(BaseModel):
    max_consultations: int = Field(
        default=20,
        description="Maximum past consultations to analyze"
    )


class ClinicalSummaryResponse(BaseModel):
    patient_id: str
    patient_name: str
    summary: str
    consultations_analyzed: int
    generated_at: datetime = Field(default_factory=datetime.utcnow)
