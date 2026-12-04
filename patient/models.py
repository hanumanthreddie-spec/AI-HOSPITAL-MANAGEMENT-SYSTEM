from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, Text, Numeric, Boolean
from sqlalchemy.orm import relationship as orm_relationship
from datetime import datetime
from app.core.database import Base

class Patient(Base):
    __tablename__ = "patients"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(String(255), unique=True, index=True) # PAT-YYYY-NNNNN
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    date_of_birth = Column(Date, nullable=True)
    gender = Column(String(255), nullable=True)
    blood_group = Column(String(255), nullable=True)
    marital_status = Column(String(255), nullable=True)
    occupation = Column(String(255), nullable=True)
    address_line1 = Column(String(255), nullable=True)
    address_line2 = Column(String(255), nullable=True)
    city = Column(String(255), nullable=True)
    state = Column(String(255), nullable=True)
    pincode = Column(String(255), nullable=True)
    country = Column(String(255), default="India")
    registration_date = Column(Date)
    status = Column(String(255), default="ACTIVE")
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = orm_relationship("User")
    allergies = orm_relationship("PatientAllergy", back_populates="patient")
    emergency_contacts = orm_relationship("EmergencyContact", back_populates="patient")
    insurance = orm_relationship("PatientInsurance", back_populates="patient", uselist=False)

class PatientAllergy(Base):
    __tablename__ = "patient_allergies"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    allergy = Column(String(255))
    severity = Column(String(255)) # MILD/MODERATE/SEVERE
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = orm_relationship("Patient", back_populates="allergies")

class EmergencyContact(Base):
    __tablename__ = "emergency_contacts"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    name = Column(String(255))
    relationship = Column(String(255))
    phone = Column(String(255))
    email = Column(String(255), nullable=True)
    is_primary = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = orm_relationship("Patient", back_populates="emergency_contacts")

class PatientInsurance(Base):
    __tablename__ = "patient_insurances"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), unique=True)
    provider = Column(String(255))
    policy_number = Column(String(255))
    group_number = Column(String(255), nullable=True)
    coverage_type = Column(String(255), nullable=True)
    valid_from = Column(Date, nullable=True)
    valid_until = Column(Date, nullable=True)
    max_coverage = Column(Numeric, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    patient = orm_relationship("Patient", back_populates="insurance")
