from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings
engine_kwargs = {
    "pool_pre_ping": True,
    "pool_size": 10,
    "max_overflow": 20,
    "pool_recycle": 1800,
}
if "sqlite" in settings.DATABASE_URL:
    engine_kwargs["connect_args"] = {"check_same_thread": False}

engine = create_engine(settings.DATABASE_URL, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    import app.auth.models as auth_models
    import app.department.models as dept_models
    import app.patient.models as pat_models
    import app.doctor.models as doc_models
    import app.appointment.models as appt_models
    import app.consultation.models as cons_models
    from app.core.security import hash_password
    from app.common.utils import generate_patient_id, generate_doctor_id

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Seeding
    if not db.query(auth_models.Role).first():
        roles = [
            auth_models.Role(name="ROLE_ADMIN", description="Administrator"),
            auth_models.Role(name="ROLE_DOCTOR", description="Doctor"),
            auth_models.Role(name="ROLE_PATIENT", description="Patient"),
        ]
        db.add_all(roles)
        db.commit()

        # Admin User
        admin_role = db.query(auth_models.Role).filter_by(name="ROLE_ADMIN").first()
        admin_user = auth_models.User(
            username="admin", email="admin@aihms.com", password_hash=hash_password("Admin@123"),
            first_name="System", last_name="Administrator"
        )
        admin_user.roles.append(admin_role)
        db.add(admin_user)
        
        db.commit()
    
    db.close()
