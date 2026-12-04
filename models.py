from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, Text, Numeric
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Consultation(Base):
    __tablename__ = "consultations"
    id = Column(Integer, primary_key=True, index=True)
    consultation_id = Column(String(255), unique=True, index=True) # CON-NNNNNN
    appointment_id = Column(Integer, ForeignKey("appointments.id"), unique=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    consultation_date = Column(Date)
    chief_complaint = Column(Text, nullable=True)
    history_present = Column(Text, nullable=True)
    examination = Column(Text, nullable=True)
    diagnosis = Column(Text, nullable=True)
    diagnosis_code = Column(String(255), nullable=True)
    treatment_plan = Column(Text, nullable=True)
    doctor_notes = Column(Text, nullable=True)
    follow_up_date = Column(Date, nullable=True)
    follow_up_notes = Column(Text, nullable=True)
    
    vitals_bp = Column(String(255), nullable=True)
    vitals_pulse = Column(Integer, nullable=True)
    vitals_temp = Column(Numeric(4, 1), nullable=True)
    vitals_weight = Column(Numeric(5, 2), nullable=True)
    vitals_height = Column(Numeric(5, 2), nullable=True)
    vitals_spo2 = Column(Integer, nullable=True)
    
    status = Column(String(255), default="IN_PROGRESS")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    appointment = relationship("Appointment")
    patient = relationship("Patient")
    doctor = relationship("Doctor")

class MedicalRecord(Base):
    __tablename__ = "medical_records"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    consultation_id = Column(Integer, ForeignKey("consultations.id"), nullable=True)
    record_type = Column(String(255))
    title = Column(String(255))
    description = Column(Text, nullable=True)
    record_date = Column(Date)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    patient = relationship("Patient")
    consultation = relationship("Consultation")
