from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Numeric, Time, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Doctor(Base):
    __tablename__ = "doctors"
    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(String(255), unique=True, index=True) # DOC-NNNNN
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    department_id = Column(Integer, ForeignKey("departments.id"))
    specialization = Column(String(255))
    qualification = Column(String(255), nullable=True)
    experience_years = Column(Integer, default=0)
    license_number = Column(String(255), unique=True)
    consultation_fee = Column(Numeric(10, 2))
    bio = Column(Text, nullable=True)
    status = Column(String(255), default="ACTIVE")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User")
    department = relationship("Department")
    availability = relationship("DoctorAvailability", back_populates="doctor")

class DoctorAvailability(Base):
    __tablename__ = "doctor_availability"
    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    day_of_week = Column(String(255)) # MONDAY-SUNDAY
    start_time = Column(Time)
    end_time = Column(Time)
    max_patients = Column(Integer, default=20)
    is_active = Column(Boolean, default=True)

    __table_args__ = (
        UniqueConstraint('doctor_id', 'day_of_week', 'start_time', name='uq_doctor_availability'),
    )

    doctor = relationship("Doctor", back_populates="availability")
