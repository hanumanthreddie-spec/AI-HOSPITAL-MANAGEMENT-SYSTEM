# AI Hospital Management System (AI HMS)

A modern, full-stack, enterprise-grade healthcare operating system built with **FastAPI**, **React 18 (Vite)**, **Tailwind CSS**, **Supabase PostgreSQL**, and an **AI Clinical Intelligence Engine** powered by **Groq** and **Google Gemini**.

---

## 📖 Simple Project Overview

**AI Hospital Management System (AI HMS)** is an end-to-end clinical workflow platform connecting patients, doctors, and hospital administrators in a unified, role-based environment. 

### Why AI HMS?
Traditional hospital systems are fragmented, difficult for patients to understand, and burden doctors with repetitive administrative charting. AI HMS bridges this gap:
1. **For Patients**: Self-service appointment scheduling, personal health records, prescription timelines, and **AI Medical Record Explanations** that translate clinical jargon, diagnoses, and medication instructions into clear, everyday language with dietary recommendations.
2. **For Doctors**: A specialized clinical workstation with dual-pane EHR charting (vitals, diagnoses, ICD-10 coding, prescriptions, private doctor notes), longitudinal patient history tracking, and **AI Clinical Briefings** that synthesize a patient's historical trajectory on demand without cross-patient data exposure.
3. **For Hospital Administrators**: Centralized control over departments, doctor provisioning, patient registries, hospital-wide appointment queues, and schedule management.

---

## 🌟 Version History (v1 vs. v2)

### 🔹 Version 1.0 (Phase 1 Baseline — Foundational EHR)
The core operational backbone of the hospital without AI capabilities:
- **Authentication & RBAC**: JWT token architecture (access & refresh token rotation) with three distinct roles (`ROLE_ADMIN`, `ROLE_DOCTOR`, `ROLE_PATIENT`).
- **Department Management**: Hospital wings, floor numbers, extensions, and specialization tracking.
- **Doctor Provisioning & Schedules**: Shift management, patient capacity limits, dynamic 30-minute booking slot generation, and double-booking prevention.
- **Patient Management**: Self-registration with automatic sequential `PAT-YYYY-NNNNN` generation, emergency contacts, insurance policies, and allergy severity tracking (`MILD`, `MODERATE`, `SEVERE`).
- **Appointment Booking Engine**: Multi-step booking wizard and status lifecycle (`SCHEDULED`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`).
- **Clinical Consultation Workspace**: Dual-pane doctor workspace for entering 6 vital signs, chief complaints, physical findings, prescriptions, and auto-generating immutable `MedicalRecord` entries.

---

### 🚀 Version 2.0 (Phase 2 — AI Clinical Intelligence & Groq Integration)
Upgraded with an active AI layer providing real-time generative clinical intelligence:
- **Groq & Gemini Unified AI Engine**:
  - Integrated high-speed LLM inference via **Groq** (using `qwen/qwen3.8-27b`) with automatic fallback to **Google Gemini**.
  - Sub-second generation latency for high-volume clinical settings.
- **AI Medical Record Explainer (Patient Portal)**:
  - Patients can click **"🤖 Explain Record"** on any past consultation.
  - Translates dense clinical diagnoses and prescriptions into simple, comforting language.
  - Explains what medications are for, recommended lifestyle/diet tips, and warning signs that require emergency attention.
- **AI Health Summary (Patient Portal)**:
  - Patients can click **"✨ AI Health Summary"** to receive a holistic briefing of their overall recovery trajectory and past visits.
- **Strictly Isolated AI Clinical Briefing (Doctor Workstation)**:
  - Doctors examining an individual patient can generate an **"AI Clinical Briefing & Synthesis"** that analyzes active problems, vital sign trends, treatment trajectory, and allergy sensitivities.
  - **Data Boundary Guarantee**: Doctors inspect each patient independently; no patient data is cross-contaminated or leaked into other patient contexts.
- **In-Consultation Quick AI Briefing**:
  - In `ConsultationForm.jsx`, doctors have quick access to an **"AI Patient History Briefing"** in the patient summary panel to review past records while entering new findings.
- **Redesigned Clinical AI UI (`<AiMarkdownViewer />`)**:
  - Custom React component rendering section pills (`Active Problems`, `Pharmacotherapy`, `Vital Trends`), metadata badges, bullet lists, and alert cards.

---

## ⚡ 1-Click Quickstart (Clone & Run)

### 1. Clone the Project
```bash
git clone <repository-url>
cd "AI HMS"
```

### 2. Configure Environment (`backend/.env`)
Your database connection to Supabase is pre-configured. To enable AI features, add your **Groq API Key**:
```env
GROQ_API_KEY=gsk_your_actual_groq_api_key_here
```
*(Optional: You can also supply `GEMINI_API_KEY=` as an alternative AI provider).*

### 3. Run the App
* **On Windows:** Double-click or run:
  ```powershell
  .\start_aihms.bat
  ```
  *(or `.\run.bat`)*

* **On macOS / Linux:**
  ```bash
  chmod +x start_aihms.sh
  ./start_aihms.sh
  ```

> 💡 **What the script does automatically:**
> - Verifies Python 3.10+ and Node.js 18+
> - Installs all backend (`pip`) and frontend (`npm`) dependencies
> - Starts the FastAPI Backend on `http://localhost:8000` (Swagger UI at `/docs`)
> - Starts the React Vite Frontend on `http://localhost:5173`
> - Automatically launches your web browser!

---

## 🔑 Default Demo Accounts

| Role | Username | Password | Key Capabilities |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin` | `Admin@123` | Full hospital oversight: Departments, Doctors, Patients, Appointments |
| **Doctor** | `satish` | `Satish@123` | Dr. Satish Kumar (Cardiology) — Consultations, Isolated Patient Files, AI Briefing |
| **Patient** | `alice` | `Alice@123` | Patient Portal — Book Visits, View History, AI Medical Record Explanations |

*(You can also register new patients at [Registration Page](http://localhost:5173/register)).*

---

## 🛠️ Complete Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend Framework** | Python 3.10+ / FastAPI, Uvicorn ASGI Server |
| **AI / LLM Layer** | **Groq API** (`qwen/qwen3.8-27b`), **Google GenAI SDK** (`gemini-2.5-flash`), JSON Mode |
| **ORM & Database** | SQLAlchemy 2.0, Supabase Cloud PostgreSQL, Psycopg2-binary |
| **Security & Auth** | Passlib (Bcrypt hashing), Python-Jose (JWT HS256 tokens), RBAC Dependencies |
| **Frontend Framework** | React 18.2, Vite 5, React Router v6 |
| **State & Data Fetching** | TanStack React Query v5, Axios (with Bearer interceptors & 401 handling) |
| **Forms & UI** | React Hook Form, Tailwind CSS v3, Custom Clinical Editorial Design System |
| **Typography** | `DM Serif Display` (clinical titles), `Inter` (body), `JetBrains Mono` (medical IDs) |

---

## 📁 Project Architecture & Directory Layout

```
AI HMS/
├── backend/
│   ├── app/
│   │   ├── ai/                    # 🧠 v2 AI Intelligence Module
│   │   │   ├── llm_client.py      # Unified Groq & Gemini provider
│   │   │   ├── schemas.py         # AI request/response Pydantic models
│   │   │   ├── service.py         # Explainer & clinical synthesis engine
│   │   │   └── router.py          # /api/v1/ai/explain-record & summary endpoints
│   │   ├── appointment/           # Booking, slots, conflict detection
│   │   ├── auth/                  # JWT auth, user profiles, refresh tokens
│   │   ├── common/                # RBAC dependencies, utils, custom exceptions
│   │   ├── consultation/          # EHR consultation notes, vitals, medical records
│   │   ├── core/                  # Database session, config, bcrypt security
│   │   ├── department/            # Department catalog and head doctors
│   │   ├── doctor/                # Doctor profiles, specialties, weekly availability
│   │   ├── patient/               # Patient demographics, allergies, emergency contacts
│   │   └── main.py                # FastAPI entry point & CORS configuration
│   ├── requirements.txt           # Python dependencies (fastapi, groq, google-genai, etc.)
│   └── .env                       # Database URL, JWT secrets, and AI API keys
│
├── frontend/
│   ├── src/
│   │   ├── api/                   # API client layer (appointments, auth, ai, etc.)
│   │   ├── components/
│   │   │   ├── layout/            # AppLayout, RailNav (collapsible), TopBar
│   │   │   └── ui/                # Buttons, Cards, Modals, Badges, AiMarkdownViewer
│   │   ├── context/               # AuthContext (roles, tokens), ThemeContext (dark/light)
│   │   └── pages/
│   │       ├── admin/             # Dashboards, department & doctor managers
│   │       ├── doctor/            # Workstation, ConsultationForm, PatientHistory
│   │       ├── patient/           # Portal, BookAppointment, MyHistory with AI
│   │       └── auth/              # LoginPage, RegisterPage
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── start_aihms.bat                # Windows 1-click startup script
├── start_aihms.sh                 # Linux/macOS 1-click startup script
└── README.md
```

---

## 🔒 Clinical Safety & Privacy Guardrails

1. **Strict Patient Data Isolation**: Patients can only request explanations and summaries for their own medical record ID. All attempts to query another patient's data are blocked with `HTTP 403 Forbidden`.
2. **Physician Disclaimers**: Every AI explanation includes clear disclaimers that AI outputs are educational and that patients must follow their doctor's direct instructions.
3. **No Patient Hallucinations**: In-prompt guardrails instruct the model never to fabricate diagnoses or alter the prescribing physician's treatment plan.
4. **Local Fallback Mode**: If the external AI service is unreachable or rate-limited, the system provides a local data aggregation so hospital operations never halt.
