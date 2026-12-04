"""
AI Service Layer powered by Groq (LLaMA 3.3 70B Versatile) / Gemini.
Translates clinical documents, synthesizes longitudinal EHR files, and isolates patient records.
"""

import json
from datetime import datetime
from typing import List, Optional
from sqlalchemy.orm import Session

from app.core.config import settings
from app.ai.llm_client import get_active_llm_provider

from app.patient.models import Patient, PatientAllergy
from app.consultation.models import Consultation
from app.doctor.models import Doctor
from app.auth.models import User


EXPLAINER_SYSTEM_PROMPT = """You are a compassionate, clear-communicating healthcare assistant.
Your goal is to translate dense medical records and clinical jargon into warm, easy-to-understand, patient-friendly explanations.

CRITICAL INSTRUCTIONS:
1. Translate medical jargon into plain everyday language (e.g. "hypertension" -> "high blood pressure", "erythema" -> "redness/inflammation").
2. Explain each prescribed medication clearly: what it is for, general best practices (e.g., take with food/water), and what to avoid.
3. Provide helpful, practical lifestyle and dietary advice relevant to the diagnosis.
4. Highlight warning signs: what symptoms mean the patient should seek immediate medical attention.
5. NEVER fabricate new diagnoses or contradict the physician. Always remind the patient to follow their doctor's exact instructions.

Respond strictly in valid JSON format matching this schema:
{
    "simple_diagnosis_explanation": "Simple 1-2 sentence explanation of what the condition is",
    "prescriptions_explanation": [
        "Medication name: Plain english description of what it does and why it was given"
    ],
    "vitals_summary": "Plain English summary of what their recorded vitals mean (e.g., Blood pressure is within healthy limits)",
    "lifestyle_and_diet_tips": [
        "Practical diet or self-care recommendation"
    ],
    "next_steps_and_warnings": "Summary of follow-up timing and red-flag symptoms to watch out for",
    "full_explanation": "A complete, friendly 2-3 paragraph overview addressed directly to the patient"
}
"""


CLINICAL_SUMMARY_SYSTEM_PROMPT = """You are an expert clinical summarization assistant for physicians.
Your task is to synthesize a patient's entire longitudinal medical history, vitals trends, and prescriptions into a high-density, actionable clinical briefing.

OUTPUT FORMAT (Markdown):
## Longitudinal Clinical Summary

### 🔴 Active Problems & Primary Diagnoses
- List recurring conditions, chronic diseases, or notable diagnostic patterns with ICD codes if noted.

### 💊 Pharmacotherapy & Treatment Trajectory
- Chronological medications prescribed, dosages, and compliance instructions.
- Flag any medications that conflict with known allergies.

### 📈 Vital Sign Analytics
- Trend analysis of Blood Pressure, Heart Rate, Temperature, BMI/Weight, and SpO2 across visits.
- Explicitly identify improving, deteriorating, or fluctuating parameters.

### ⚠️ Critical Alerts & Sensitivities
- Patient allergies and reported severity.
- Known risks and cross-reactivity warnings.

### 📋 Consultation Timeline (Most Recent Visits)
- Brief highlights from the most recent visits.

### 📌 Pending Recommendations & Follow-ups
- Pending orders, scheduled follow-up targets, or lifestyle monitor requests.

RULES:
1. Speak as a clinician to a fellow clinician. Use precise medical terminology.
2. Ground all deductions strictly in the provided data. Do not hallucinate findings.
3. Highlight critical emergencies or adverse flags with ⚠️.
"""


def _invoke_llm(system_prompt: str, user_prompt: str, json_mode: bool = False) -> str:
    """
    Invokes the active LLM provider (Groq or Gemini) uniformly.
    """
    provider, client = get_active_llm_provider()

    if provider == "groq":
        kwargs = {
            "model": settings.GROQ_MODEL,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            "temperature": 0.2,
            "max_tokens": 2048,
        }
        if json_mode:
            kwargs["response_format"] = {"type": "json_object"}

        chat_completion = client.chat.completions.create(**kwargs)
        return chat_completion.choices[0].message.content

    elif provider == "gemini":
        from google.genai import types
        cfg = types.GenerateContentConfig(
            system_instruction=system_prompt,
            temperature=0.25,
            max_output_tokens=2048
        )
        if json_mode:
            cfg.response_mime_type = "application/json"

        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=user_prompt,
            config=cfg
        )
        return response.text

    raise ValueError(f"Unknown provider: {provider}")


def explain_medical_record(
    consultation_id: int,
    patient_id: int,
    language: str,
    db: Session
) -> dict:
    """
    Translates a consultation record into patient-friendly language.
    Guarantees that the consultation belongs to the specified patient_id.
    """
    cons = db.query(Consultation).filter(
        Consultation.id == consultation_id,
        Consultation.patient_id == patient_id
    ).first()

    if not cons:
        raise ValueError("Medical consultation not found or access denied")

    # Fetch Doctor details
    doctor = db.query(Doctor).filter(Doctor.id == cons.doctor_id).first()
    doctor_user = db.query(User).filter(User.id == doctor.user_id).first() if doctor else None
    doctor_name = f"Dr. {doctor_user.first_name} {doctor_user.last_name}" if doctor_user else f"Doctor #{cons.doctor_id}"

    # Fetch Patient details
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    patient_user = db.query(User).filter(User.id == patient.user_id).first() if patient else None
    patient_name = f"{patient_user.first_name} {patient_user.last_name}" if patient_user else "Patient"

    # Fetch allergies
    allergies = db.query(PatientAllergy).filter(PatientAllergy.patient_id == patient_id).all()
    allergy_list = [f"{a.allergy} ({a.severity})" for a in allergies]

    # Format vitals string
    vitals_dict = {}
    if cons.vitals_bp: vitals_dict["Blood Pressure"] = cons.vitals_bp
    if cons.vitals_pulse: vitals_dict["Pulse"] = f"{cons.vitals_pulse} bpm"
    if cons.vitals_temp: vitals_dict["Temperature"] = f"{cons.vitals_temp} °F"
    if cons.vitals_weight: vitals_dict["Weight"] = f"{cons.vitals_weight} kg"
    if cons.vitals_height: vitals_dict["Height"] = f"{cons.vitals_height} cm"
    if cons.vitals_spo2: vitals_dict["Oxygen Saturation (SpO2)"] = f"{cons.vitals_spo2} %"

    user_prompt = f"""
Patient Name: {patient_name}
Consultation Date: {cons.consultation_date}
Attending Physician: {doctor_name}
Language requested: {language}

Known Patient Allergies: {', '.join(allergy_list) if allergy_list else 'None reported'}

Clinical Data Recorded:
- Chief Complaint: {cons.chief_complaint or 'N/A'}
- History of Present Illness: {cons.history_present or 'N/A'}
- Physical Examination: {cons.examination or 'N/A'}
- Primary Diagnosis: {cons.diagnosis or 'N/A'} (ICD code: {cons.diagnosis_code or 'None'})
- Prescribed Treatment Plan & Medications: {cons.treatment_plan or 'None specified'}
- Recorded Vitals: {json.dumps(vitals_dict)}
- Follow-up recommendation: {cons.follow_up_date or 'None specified'} - {cons.follow_up_notes or ''}

Please translate this consultation into clear, comforting, easy-to-understand language for {patient_name} in {language}.
"""

    try:
        raw_text = _invoke_llm(EXPLAINER_SYSTEM_PROMPT, user_prompt, json_mode=True)
        parsed = json.loads(raw_text)
    except ValueError as ve:
        raise ve
    except Exception as e:
        parsed = {
            "simple_diagnosis_explanation": cons.diagnosis or "Clinical assessment completed.",
            "prescriptions_explanation": [cons.treatment_plan or "Follow your physician's instructions."],
            "vitals_summary": f"Vitals recorded: {', '.join(f'{k}: {v}' for k, v in vitals_dict.items())}" if vitals_dict else "No vitals were recorded during this visit.",
            "lifestyle_and_diet_tips": ["Rest adequately, drink plenty of fluids, and take prescribed medicines as instructed."],
            "next_steps_and_warnings": f"Return for follow-up on {cons.follow_up_date or 'as recommended'}. If symptoms worsen, contact the hospital immediately.",
            "full_explanation": f"During your visit on {cons.consultation_date} with {doctor_name}, you were evaluated for {cons.chief_complaint or 'your symptoms'}. The diagnosis was {cons.diagnosis or 'reviewed'}. Please follow the treatment plan: {cons.treatment_plan or 'as discussed'}."
        }

    return {
        "consultation_id": cons.id,
        "doctor_name": doctor_name,
        "consultation_date": str(cons.consultation_date),
        "original_diagnosis": cons.diagnosis,
        "simple_diagnosis_explanation": parsed.get("simple_diagnosis_explanation", ""),
        "prescriptions_explanation": parsed.get("prescriptions_explanation", []),
        "vitals_summary": parsed.get("vitals_summary"),
        "lifestyle_and_diet_tips": parsed.get("lifestyle_and_diet_tips", []),
        "next_steps_and_warnings": parsed.get("next_steps_and_warnings", ""),
        "full_explanation": parsed.get("full_explanation", "")
    }


def generate_doctor_patient_summary(
    patient_id: int,
    max_consultations: int,
    db: Session
) -> dict:
    """
    Generates a doctor-facing longitudinal clinical summary for a specific patient.
    Aggregates all consultations, allergies, and vitals.
    """
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise ValueError(f"Patient #{patient_id} not found")

    user = db.query(User).filter(User.id == patient.user_id).first()
    patient_name = f"{user.first_name} {user.last_name}" if user else f"Patient #{patient.id}"

    allergies = db.query(PatientAllergy).filter(PatientAllergy.patient_id == patient_id).all()
    allergy_lines = [f"- {a.allergy} ({a.severity}){' — ' + a.notes if a.notes else ''}" for a in allergies]

    consultations = db.query(Consultation).filter(
        Consultation.patient_id == patient_id
    ).order_by(Consultation.consultation_date.desc()).limit(max_consultations).all()

    if not consultations:
        return {
            "patient_id": patient.patient_id or f"PAT-{patient.id}",
            "patient_name": patient_name,
            "summary": "## No Clinical Consultations Recorded\n\nNo completed or in-progress consultations are available for this patient yet.",
            "consultations_analyzed": 0,
            "generated_at": datetime.utcnow()
        }

    formatted_consultations = []
    for c in consultations:
        doc = db.query(Doctor).filter(Doctor.id == c.doctor_id).first()
        doc_user = db.query(User).filter(User.id == doc.user_id).first() if doc else None
        d_name = f"Dr. {doc_user.first_name} {doc_user.last_name}" if doc_user else f"Doctor #{c.doctor_id}"

        vitals = []
        if c.vitals_bp: vitals.append(f"BP {c.vitals_bp}")
        if c.vitals_pulse: vitals.append(f"Pulse {c.vitals_pulse}bpm")
        if c.vitals_temp: vitals.append(f"Temp {c.vitals_temp}°F")
        if c.vitals_weight: vitals.append(f"Weight {c.vitals_weight}kg")
        if c.vitals_height: vitals.append(f"Height {c.vitals_height}cm")
        if c.vitals_spo2: vitals.append(f"SpO2 {c.vitals_spo2}%")
        vitals_str = ", ".join(vitals) if vitals else "None"

        formatted_consultations.append(f"""
Date: {c.consultation_date} | Clinician: {d_name} | Status: {c.status}
Chief Complaint: {c.chief_complaint or 'N/A'}
History: {c.history_present or 'N/A'}
Diagnosis: {c.diagnosis or 'N/A'} {f'[{c.diagnosis_code}]' if c.diagnosis_code else ''}
Vitals: {vitals_str}
Treatment: {c.treatment_plan or 'N/A'}
Follow-up: {c.follow_up_date or 'None'} ({c.follow_up_notes or ''})
""")

    prompt_data = f"""
PATIENT DEMOGRAPHICS:
- Identification: {patient.patient_id or f'PAT-{patient.id}'}
- Name: {patient_name}
- Gender: {patient.gender or 'N/A'}
- Date of Birth: {patient.date_of_birth or 'N/A'}
- Blood Group: {patient.blood_group or 'N/A'}

KNOWN ALLERGIES:
{chr(10).join(allergy_lines) if allergy_lines else 'None recorded'}

CONSULTATION HISTORY ({len(consultations)} entries analyzed):
{''.join(formatted_consultations)}

Synthesize this patient's clinical file into an actionable summary for the doctor.
"""

    try:
        summary_text = _invoke_llm(CLINICAL_SUMMARY_SYSTEM_PROMPT, prompt_data, json_mode=False)
    except ValueError as ve:
        raise ve
    except Exception as e:
        summary_text = f"## Clinical Summary (Local Aggregation)\n\n**Patient**: {patient_name} ({patient.patient_id})\n**Total Consultations**: {len(consultations)}\n\n### Latest Diagnosis:\n- {consultations[0].diagnosis or 'N/A'} on {consultations[0].consultation_date}\n\n### Latest Prescriptions:\n- {consultations[0].treatment_plan or 'None specified'}\n\n### Known Allergies:\n" + ("\n".join(allergy_lines) if allergy_lines else "None recorded")

    return {
        "patient_id": patient.patient_id or f"PAT-{patient.id}",
        "patient_name": patient_name,
        "summary": summary_text,
        "consultations_analyzed": len(consultations),
        "generated_at": datetime.utcnow()
    }
