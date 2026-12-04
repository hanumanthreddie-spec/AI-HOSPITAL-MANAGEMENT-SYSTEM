import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import PatientIdBadge from '../../components/ui/PatientIdBadge';
import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { generatePatientSummary } from '../../api/ai';
import AiMarkdownViewer from '../../components/ui/AiMarkdownViewer';

export default function ConsultationForm() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { register, handleSubmit, reset } = useForm();
  
  const [appointment, setAppointment] = useState(null);
  const [patient, setPatient] = useState(null);
  const [allergies, setAllergies] = useState([]);
  const [existingCons, setExistingCons] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // AI Briefing State
  const [aiBriefing, setAiBriefing] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  useEffect(() => {
    const loadDetails = async () => {
      try {
        const [apptRes, consRes] = await Promise.allSettled([
          client.get(`/appointments/${appointmentId}`),
          client.get(`/consultations/by-appointment/${appointmentId}`)
        ]);

        if (apptRes.status === 'fulfilled') {
          const apptData = apptRes.value.data.data;
          setAppointment(apptData);
          if (apptData?.patient) {
            setPatient(apptData.patient);
            try {
              const allergyRes = await client.get(`/patients/${apptData.patient.id}/allergies`);
              setAllergies(allergyRes.data.data || []);
            } catch (e) {
              console.error('Allergies fetch error', e);
            }
          }
        }

        if (consRes.status === 'fulfilled' && consRes.value.data.data) {
          const cData = consRes.value.data.data;
          setExistingCons(cData);
          reset({
            chief_complaint: cData.chief_complaint || '',
            history: cData.history_present || '',
            examination: cData.examination || '',
            diagnosis: cData.diagnosis || '',
            diagnosis_code: cData.diagnosis_code || '',
            treatment_plan: cData.treatment_plan || '',
            doctor_notes: cData.doctor_notes || '',
            follow_up_date: cData.follow_up_date || '',
            follow_up_notes: cData.follow_up_notes || '',
            vitals_bp: cData.vitals_bp || '',
            vitals_pulse: cData.vitals_pulse || '',
            vitals_temp: cData.vitals_temp || '',
            vitals_weight: cData.vitals_weight || '',
            vitals_height: cData.vitals_height || '',
            vitals_spo2: cData.vitals_spo2 || '',
          });
        }
      } catch (err) {
        console.error('Failed to load appointment details', err);
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [appointmentId, reset]);

  const saveConsultation = async (formData, status = 'COMPLETED') => {
    if (!appointment) return alert('Appointment details missing');
    setSubmitting(true);
    try {
      const payload = {
        appointment_id: parseInt(appointmentId),
        patient_id: appointment.patient_id,
        doctor_id: appointment.doctor_id,
        consultation_date: new Date().toISOString().split('T')[0],
        chief_complaint: formData.chief_complaint || appointment.reason || 'Consultation',
        history_present: formData.history || null,
        examination: formData.examination || null,
        diagnosis: formData.diagnosis || 'General Clinical Evaluation',
        diagnosis_code: formData.diagnosis_code || null,
        treatment_plan: formData.treatment_plan || null,
        doctor_notes: formData.doctor_notes || null,
        follow_up_date: formData.follow_up_date || null,
        follow_up_notes: formData.follow_up_notes || null,
        vitals_bp: formData.vitals_bp || null,
        vitals_pulse: formData.vitals_pulse ? parseInt(formData.vitals_pulse) : null,
        vitals_temp: formData.vitals_temp ? parseFloat(formData.vitals_temp) : null,
        vitals_weight: formData.vitals_weight ? parseFloat(formData.vitals_weight) : null,
        vitals_height: formData.vitals_height ? parseFloat(formData.vitals_height) : null,
        vitals_spo2: formData.vitals_spo2 ? parseInt(formData.vitals_spo2) : null,
        status: status
      };

      await client.post('/consultations', payload);
      alert(`Consultation ${status === 'COMPLETED' ? 'completed' : 'saved as draft'} successfully!`);
      navigate('/doctor');
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving consultation');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate">Loading consultation workspace...</div>;
  }

  const patientName = patient?.user ? `${patient.user.first_name} ${patient.user.last_name}` : `Patient #${appointment?.patient_id}`;

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6 overflow-hidden">
      {/* Left Pane - Patient Summary */}
      <div className="w-[35%] flex flex-col gap-6 overflow-y-auto pr-2">
        <Card title="Patient Summary">
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-ink">{patientName}</h2>
              <PatientIdBadge id={patient?.patient_id || `PAT-${appointment?.patient_id}`} className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate text-xs uppercase tracking-wider block">Gender</span>
                <p className="font-medium text-ink">{patient?.gender || 'N/A'}</p>
              </div>
              <div>
                <span className="text-slate text-xs uppercase tracking-wider block">Blood Group</span>
                <p className="font-semibold text-rose">{patient?.blood_group || 'N/A'}</p>
              </div>
              <div>
                <span className="text-slate text-xs uppercase tracking-wider block">Date of Birth</span>
                <p className="font-medium text-ink font-mono text-xs">{patient?.date_of_birth || 'N/A'}</p>
              </div>
              <div>
                <span className="text-slate text-xs uppercase tracking-wider block">Phone / Contact</span>
                <p className="font-medium text-ink text-xs">{patient?.user?.phone || 'N/A'}</p>
              </div>
            </div>
            <div>
              <span className="text-slate text-sm">Reason for Visit:</span>
              <p className="font-medium text-ink text-sm mt-1">{appointment?.reason || 'General Consultation'}</p>
            </div>
            <div>
              <span className="text-slate text-sm">Allergies:</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {allergies.length === 0 ? (
                  <span className="text-xs text-slate">No allergies recorded</span>
                ) : (
                  allergies.map(a => (
                    <span key={a.id} className="px-2 py-1 bg-rose bg-opacity-10 text-rose rounded text-xs font-medium">
                      {a.allergy} ({a.severity})
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* AI Patient Briefing Button & Panel */}
            <div className="pt-3 border-t border-default/60">
              <Button
                type="button"
                variant={aiBriefing ? "secondary" : "primary"}
                size="sm"
                className="w-full text-xs"
                isLoading={aiLoading}
                onClick={async () => {
                  if (!patient?.id) return;
                  if (aiBriefing) {
                    setShowAiModal(!showAiModal);
                    return;
                  }
                  setAiLoading(true);
                  try {
                    const res = await generatePatientSummary(patient.id, 10);
                    setAiBriefing(res.data.data);
                    setShowAiModal(true);
                  } catch (e) {
                    alert(e.response?.data?.message || 'AI Briefing currently unavailable');
                  } finally {
                    setAiLoading(false);
                  }
                }}
              >
                {aiBriefing ? (showAiModal ? '▲ Hide AI Briefing' : '▼ Show AI Briefing') : '🤖 AI Patient History Briefing'}
              </Button>

              {showAiModal && aiBriefing && (
                <div className="mt-3 p-3 bg-surface border border-sage/40 rounded-lg text-xs space-y-2 max-h-72 overflow-y-auto shadow-inner">
                  <div className="font-semibold text-sage flex items-center justify-between border-b border-default pb-1.5">
                    <span className="flex items-center gap-1.5">
                      <span>🩺</span>
                      <span>Clinical Trajectory</span>
                    </span>
                    <span className="text-[10px] text-slate">{aiBriefing.consultations_analyzed} visits analyzed</span>
                  </div>
                  <div>
                    <AiMarkdownViewer content={aiBriefing.summary} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card title="Patient Vitals">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <FormField label="BP (e.g. 120/80)" {...register('vitals_bp')} />
            <FormField label="Pulse (bpm)" type="number" {...register('vitals_pulse')} />
            <FormField label="Temp (°F)" type="number" step="0.1" {...register('vitals_temp')} />
            <FormField label="Weight (kg)" type="number" step="0.1" {...register('vitals_weight')} />
            <FormField label="Height (cm)" type="number" step="0.1" {...register('vitals_height')} />
            <FormField label="SpO2 (%)" type="number" {...register('vitals_spo2')} />
          </div>
        </Card>
      </div>

      {/* Right Pane - Consultation Form */}
      <div className="w-[65%] overflow-y-auto pr-2">
        <Card title="Consultation Details">
          <form onSubmit={handleSubmit(data => saveConsultation(data, 'COMPLETED'))} className="space-y-6">
            <FormField 
              label="Chief Complaint" 
              type="textarea" 
              defaultValue={appointment?.reason}
              placeholder="What brings the patient in today?"
              {...register('chief_complaint')} 
            />
            
            <FormField 
              label="History of Present Illness" 
              type="textarea" 
              placeholder="Symptoms onset, severity, progression..."
              {...register('history')} 
            />

            <FormField 
              label="Physical Examination" 
              type="textarea" 
              placeholder="Clinical findings, observations..."
              {...register('examination')} 
            />
            
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Diagnosis" placeholder="Primary diagnosis" {...register('diagnosis', { required: true })} />
              <FormField label="ICD-10 Code (Optional)" placeholder="e.g. J00" {...register('diagnosis_code')} />
            </div>
            
            <FormField 
              label="Treatment Plan / Prescriptions" 
              type="textarea" 
              placeholder="Medications, dosage, diet, and lifestyle recommendations..."
              {...register('treatment_plan')} 
            />
            
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Follow-up Date" type="date" {...register('follow_up_date')} />
              <FormField label="Follow-up Notes" placeholder="Special instructions for next visit" {...register('follow_up_notes')} />
            </div>

            <FormField 
              label="Doctor's Private Notes" 
              type="textarea" 
              placeholder="Internal notes (not shown to patient)"
              {...register('doctor_notes')} 
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-default">
              <Button 
                type="button" 
                variant="ghost" 
                disabled={submitting}
                onClick={handleSubmit(data => saveConsultation(data, 'IN_PROGRESS'))}
              >
                Save Draft
              </Button>
              <Button type="submit" isLoading={submitting}>
                Complete Consultation
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
