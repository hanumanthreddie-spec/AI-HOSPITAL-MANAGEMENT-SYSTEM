import datetime
from sqlalchemy.orm import Session

def generate_patient_id(db: Session) -> str:
    from app.patient.models import Patient
    year = datetime.datetime.now().year
    count = db.query(Patient).filter(Patient.patient_id.like(f"PAT-{year}-%")).count() + 1
    return f"PAT-{year}-{count:05d}"

def generate_doctor_id(db: Session) -> str:
    from app.doctor.models import Doctor
    count = db.query(Doctor).count() + 1
    return f"DOC-{count:05d}"

def generate_appointment_id(db: Session) -> str:
    from app.appointment.models import Appointment
    count = db.query(Appointment).count() + 1
    return f"APT-{count:06d}"

def generate_consultation_id(db: Session) -> str:
    from app.consultation.models import Consultation
    count = db.query(Consultation).count() + 1
    return f"CON-{count:06d}"
