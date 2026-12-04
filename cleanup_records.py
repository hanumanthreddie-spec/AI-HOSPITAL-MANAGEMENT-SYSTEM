from app.core.database import SessionLocal
import app.auth.models as auth_m
import app.department.models as dept_m
import app.doctor.models as doc_m
import app.patient.models as pat_m
import app.appointment.models as appt_m
import app.consultation.models as cons_m

db = SessionLocal()

print('=== CURRENT DOCTORS ===')
for d in db.query(doc_m.Doctor).all():
    u = db.query(auth_m.User).filter(auth_m.User.id == d.user_id).first()
    uname = u.username if u else 'None'
    name = f'{u.first_name} {u.last_name}' if u else 'No Name'
    print(f'ID={d.id}, doctor_id={d.doctor_id}, username={uname}, name={name}')

print('\n=== CURRENT PATIENTS ===')
for p in db.query(pat_m.Patient).all():
    u = db.query(auth_m.User).filter(auth_m.User.id == p.user_id).first()
    uname = u.username if u else 'None'
    name = f'{u.first_name} {u.last_name}' if u else 'No Name'
    print(f'ID={p.id}, patient_id={p.patient_id}, username={uname}, name={name}')

# 1. Remove Dr. Emily Clark (keep Dr. satish kumar / DOC-00001)
doctors_to_remove = db.query(doc_m.Doctor).filter(doc_m.Doctor.id != 1).all()
for d in doctors_to_remove:
    print(f'Removing Doctor ID={d.id} ({d.doctor_id})...')
    appts = db.query(appt_m.Appointment).filter(appt_m.Appointment.doctor_id == d.id).all()
    for a in appts:
        conss = db.query(cons_m.Consultation).filter(cons_m.Consultation.appointment_id == a.id).all()
        for c in conss:
            db.query(cons_m.MedicalRecord).filter(cons_m.MedicalRecord.consultation_id == c.id).delete()
            db.delete(c)
        db.delete(a)
    
    db.query(doc_m.DoctorAvailability).filter(doc_m.DoctorAvailability.doctor_id == d.id).delete()
    
    user_id = d.user_id
    db.delete(d)
    db.flush()
    
    if user_id:
        db.query(auth_m.UserRole).filter(auth_m.UserRole.user_id == user_id).delete()
        db.query(auth_m.RefreshToken).filter(auth_m.RefreshToken.user_id == user_id).delete()
        db.query(auth_m.User).filter(auth_m.User.id == user_id).delete()

# 2. Keep PAT 1 (id=1 / PAT-2026-00001) and PAT 3 (id=3 / PAT-2026-00003), remove remaining patients
keep_patient_ids = [1, 3]
patients_to_remove = db.query(pat_m.Patient).filter(~pat_m.Patient.id.in_(keep_patient_ids)).all()
for p in patients_to_remove:
    print(f'Removing Patient ID={p.id} ({p.patient_id})...')
    appts = db.query(appt_m.Appointment).filter(appt_m.Appointment.patient_id == p.id).all()
    for a in appts:
        conss = db.query(cons_m.Consultation).filter(cons_m.Consultation.appointment_id == a.id).all()
        for c in conss:
            db.query(cons_m.MedicalRecord).filter(cons_m.MedicalRecord.consultation_id == c.id).delete()
            db.delete(c)
        db.delete(a)

    db.query(cons_m.MedicalRecord).filter(cons_m.MedicalRecord.patient_id == p.id).delete()
    db.query(pat_m.PatientAllergy).filter(pat_m.PatientAllergy.patient_id == p.id).delete()
    db.query(pat_m.EmergencyContact).filter(pat_m.EmergencyContact.patient_id == p.id).delete()
    db.query(pat_m.PatientInsurance).filter(pat_m.PatientInsurance.patient_id == p.id).delete()
    
    user_id = p.user_id
    db.delete(p)
    db.flush()
    
    if user_id:
        db.query(auth_m.UserRole).filter(auth_m.UserRole.user_id == user_id).delete()
        db.query(auth_m.RefreshToken).filter(auth_m.RefreshToken.user_id == user_id).delete()
        db.query(auth_m.User).filter(auth_m.User.id == user_id).delete()

db.commit()

print('\n=== CLEANUP COMPLETED SUCCESSFULLY ===')
print('Remaining Doctors:')
for d in db.query(doc_m.Doctor).all():
    u = db.query(auth_m.User).filter(auth_m.User.id == d.user_id).first()
    uname = u.username if u else 'None'
    name = f'{u.first_name} {u.last_name}' if u else 'No Name'
    print(f'ID={d.id}, doctor_id={d.doctor_id}, username={uname}, name={name}')

print('\nRemaining Patients:')
for p in db.query(pat_m.Patient).all():
    u = db.query(auth_m.User).filter(auth_m.User.id == p.user_id).first()
    uname = u.username if u else 'None'
    name = f'{u.first_name} {u.last_name}' if u else 'No Name'
    print(f'ID={p.id}, patient_id={p.patient_id}, username={uname}, name={name}')
