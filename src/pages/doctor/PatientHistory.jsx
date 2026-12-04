import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import StatusBadge from '../../components/ui/StatusBadge';
import PatientIdBadge from '../../components/ui/PatientIdBadge';
import client from '../../api/client';
import { generatePatientSummary, explainMedicalRecord } from '../../api/ai';
import AiMarkdownViewer from '../../components/ui/AiMarkdownViewer';

export default function PatientHistory() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [allergies, setAllergies] = useState([]);
  const [loading, setLoading] = useState(true);

  // AI Longitudinal Summary States for this individual patient
  const [aiSummary, setAiSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [summaryError, setSummaryError] = useState(null);

  // AI Record Explainer States (per record)
  const [explainingId, setExplainingId] = useState(null);
  const [explanations, setExplanations] = useState({});
  const [explainErrors, setExplainErrors] = useState({});

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const [patRes, consRes, allRes] = await Promise.allSettled([
          client.get(`/patients/${id}`),
          client.get(`/consultations/patient/${id}`, { params: { t: Date.now() } }),
          client.get(`/patients/${id}/allergies`)
        ]);

        if (patRes.status === 'fulfilled') setPatient(patRes.value.data.data);
        if (consRes.status === 'fulfilled') setHistory(consRes.value.data.data || []);
        if (allRes.status === 'fulfilled') setAllergies(allRes.value.data.data || []);
      } catch (err) {
        console.error('Failed to load patient history', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPatientData();
  }, [id]);

  const handleGenerateSummary = async () => {
    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const res = await generatePatientSummary(parseInt(id));
      setAiSummary(res.data.data);
      setShowSummary(true);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to generate clinical summary. Please ensure AI key is configured.';
      setSummaryError(msg);
      setShowSummary(true);
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleExplainRecord = async (recordId) => {
    setExplainingId(recordId);
    setExplainErrors(prev => ({ ...prev, [recordId]: null }));
    try {
      const res = await explainMedicalRecord(recordId, 'English');
      setExplanations(prev => ({ ...prev, [recordId]: res.data.data }));
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not explain record.';
      setExplainErrors(prev => ({ ...prev, [recordId]: msg }));
    } finally {
      setExplainingId(null);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-slate">Loading patient clinical history...</div>;
  }

  const patientName = patient?.user ? `${patient.user.first_name} ${patient.user.last_name}` : `Patient #${id}`;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link to="/doctor/patients" className="text-sm text-sage hover:underline flex items-center gap-1 mb-2">
            ← Back to My Patients
          </Link>
          <h1 className="text-3xl font-display text-ink">Individual Patient Clinical File</h1>
          <p className="text-slate text-sm mt-0.5">Strictly isolated record for {patientName}.</p>
        </div>

        {patient && (
          <div className="flex items-center gap-3">
            <Button
              onClick={handleGenerateSummary}
              isLoading={summaryLoading}
              variant={aiSummary ? 'secondary' : 'primary'}
            >
              {aiSummary ? '🔄 Refresh AI Briefing' : '🤖 Generate AI Clinical Briefing'}
            </Button>
          </div>
        )}
      </div>

      {/* Patient Summary Header Card */}
      {patient && (
        <Card className="bg-surface border-default">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-default pb-4 mb-4">
            <div>
              <h2 className="text-2xl font-semibold text-ink font-display">{patientName}</h2>
              <PatientIdBadge id={patient.patient_id || `PAT-${patient.id}`} className="mt-1" />
            </div>
            <div className="flex gap-2">
              <Badge variant={patient.status === 'ACTIVE' ? 'sage' : 'slate'}>{patient.status || 'ACTIVE'}</Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-slate text-xs uppercase tracking-wider block">Gender</span>
              <span className="font-medium text-ink">{patient.gender || 'N/A'}</span>
            </div>
            <div>
              <span className="text-slate text-xs uppercase tracking-wider block">Blood Group</span>
              <span className="font-semibold text-rose">{patient.blood_group || 'N/A'}</span>
            </div>
            <div>
              <span className="text-slate text-xs uppercase tracking-wider block">Date of Birth</span>
              <span className="font-medium text-ink font-mono">{patient.date_of_birth || 'N/A'}</span>
            </div>
            <div>
              <span className="text-slate text-xs uppercase tracking-wider block">Phone</span>
              <span className="font-medium text-ink">{patient.user?.phone || 'N/A'}</span>
            </div>
          </div>

          {/* Allergies Alert Bar */}
          <div className="mt-4 pt-3 border-t border-default/60 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate font-semibold">Known Allergies:</span>
            {allergies.length === 0 ? (
              <span className="text-xs text-slate italic">None recorded</span>
            ) : (
              allergies.map(a => (
                <span key={a.id} className="px-2 py-0.5 bg-rose/15 text-rose border border-rose/30 rounded text-xs font-semibold">
                  ⚠️ {a.allergy} ({a.severity})
                </span>
              ))
            )}
          </div>
        </Card>
      )}

      {/* AI Longitudinal Summary Panel */}
      {showSummary && (
        <Card className="border border-sage/40 bg-surface shadow-md relative overflow-hidden transition-all rounded-xl">
          {/* Subtle gradient banner */}
          <div className="bg-gradient-to-r from-sage/15 via-copper/10 to-transparent p-4 border-b border-default flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-sage/20 border border-sage/30 flex items-center justify-center text-xl shadow-sm">
                🩺
              </div>
              <div>
                <h3 className="font-display font-semibold text-ink text-lg leading-tight flex items-center gap-2">
                  <span>AI Clinical Briefing & Longitudinal Synthesis</span>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-sage/20 text-sage font-bold tracking-wider">Groq AI</span>
                </h3>
                <p className="text-xs text-slate mt-0.5">Comprehensive trajectory for Dr. evaluating {patientName}</p>
              </div>
            </div>
            <button
              onClick={() => setShowSummary(false)}
              className="text-slate hover:text-ink text-sm p-1.5 rounded-md hover:bg-surface-hover transition-colors"
              title="Close Summary"
            >
              ✕
            </button>
          </div>

          <div className="p-5">
            {summaryError ? (
              <div className="p-3 bg-rose/10 border border-rose/30 text-rose rounded-lg text-sm flex items-center gap-2">
                <span>⚠️</span>
                <span>{summaryError}</span>
              </div>
            ) : aiSummary ? (
              <div className="space-y-4">
                <div className="bg-surface-hover/40 rounded-lg p-4 border border-default/70">
                  <AiMarkdownViewer content={aiSummary.summary} />
                </div>
                <div className="flex flex-wrap items-center justify-between text-xs text-slate pt-3 border-t border-default/60">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-sage inline-block animate-pulse" />
                    Synthesized from {aiSummary.consultations_analyzed} consultation record(s)
                  </span>
                  <span className="font-mono">Generated: {new Date(aiSummary.generated_at).toLocaleTimeString()}</span>
                </div>
              </div>
            ) : null}
          </div>
        </Card>
      )}

      {/* Consultation & Prescriptions Timeline */}
      <div className="space-y-4">
        <h2 className="text-xl font-display text-ink">Past Checkups & Prescriptions</h2>

        {history.length === 0 ? (
          <Card className="text-center py-8 text-slate">
            No consultations recorded for this patient yet.
          </Card>
        ) : (
          history.map((record) => {
            const docName = record.doctor?.user 
              ? `Dr. ${record.doctor.user.first_name} ${record.doctor.user.last_name}` 
              : `Doctor #${record.doctor_id}`;
            const dept = record.doctor?.department?.name || record.doctor?.specialization || 'Clinical';
            const hasVitals = record.vitals_bp || record.vitals_pulse || record.vitals_temp || record.vitals_weight || record.vitals_spo2;
            const explanation = explanations[record.id];
            const isExplaining = explainingId === record.id;
            const explainError = explainErrors[record.id];

            return (
              <Card key={record.id} className="border border-default bg-surface hover:border-sage/40 transition-all shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-default pb-3 mb-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-lg text-ink font-display">{docName}</h3>
                      <StatusBadge status={record.status} />
                    </div>
                    <p className="text-xs text-sage font-medium mt-0.5">{dept}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono bg-surface-hover border border-default px-2.5 py-1 rounded text-ink font-medium">
                      🗓️ {record.consultation_date}
                    </span>
                    <Button
                      size="sm"
                      variant={explanation ? 'secondary' : 'ghost'}
                      onClick={() => handleExplainRecord(record.id)}
                      isLoading={isExplaining}
                      className="text-xs"
                    >
                      {explanation ? '🔄 Re-explain' : '💡 Patient Explanation View'}
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Diagnosis & Complaints */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-surface-hover/60 p-3.5 rounded-lg border border-default/60">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-slate font-semibold block mb-1">Chief Complaint</span>
                      <p className="text-sm text-ink font-medium">{record.chief_complaint || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs uppercase tracking-wider text-slate font-semibold block mb-1">Diagnosis</span>
                      <div className="flex items-center gap-2">
                        <p className="text-sm text-ink font-medium">{record.diagnosis || 'Clinical assessment'}</p>
                        {record.diagnosis_code && <Badge variant="copper" className="text-[10px]">{record.diagnosis_code}</Badge>}
                      </div>
                    </div>
                  </div>

                  {/* Treatment Plan & Prescriptions */}
                  <div className="border border-sage/30 bg-sage/5 rounded-lg p-4 space-y-2">
                    <div className="flex items-center gap-2 text-sage font-semibold text-sm">
                      <span>💊</span> Prescribed Treatment & Medication Plan:
                    </div>
                    <p className="text-sm text-ink whitespace-pre-line leading-relaxed font-medium pl-6">
                      {record.treatment_plan || 'No prescription written.'}
                    </p>
                  </div>

                  {/* Vitals */}
                  {hasVitals && (
                    <div className="pt-2 border-t border-default/60">
                      <span className="text-xs uppercase tracking-wider text-slate font-semibold block mb-2">Vitals Recorded:</span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-center text-xs">
                        {record.vitals_bp && (
                          <div className="p-2 bg-surface-hover rounded border border-default">
                            <span className="text-slate block">BP</span>
                            <span className="font-semibold text-ink font-mono">{record.vitals_bp}</span>
                          </div>
                        )}
                        {record.vitals_pulse && (
                          <div className="p-2 bg-surface-hover rounded border border-default">
                            <span className="text-slate block">Pulse</span>
                            <span className="font-semibold text-ink font-mono">{record.vitals_pulse} bpm</span>
                          </div>
                        )}
                        {record.vitals_temp && (
                          <div className="p-2 bg-surface-hover rounded border border-default">
                            <span className="text-slate block">Temp</span>
                            <span className="font-semibold text-ink font-mono">{record.vitals_temp}°F</span>
                          </div>
                        )}
                        {record.vitals_weight && (
                          <div className="p-2 bg-surface-hover rounded border border-default">
                            <span className="text-slate block">Weight</span>
                            <span className="font-semibold text-ink font-mono">{record.vitals_weight} kg</span>
                          </div>
                        )}
                        {record.vitals_height && (
                          <div className="p-2 bg-surface-hover rounded border border-default">
                            <span className="text-slate block">Height</span>
                            <span className="font-semibold text-ink font-mono">{record.vitals_height} cm</span>
                          </div>
                        )}
                        {record.vitals_spo2 && (
                          <div className="p-2 bg-surface-hover rounded border border-default">
                            <span className="text-slate block">SpO2</span>
                            <span className="font-semibold text-ink font-mono">{record.vitals_spo2}%</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Private Doctor Notes */}
                  {record.doctor_notes && (
                    <div className="p-3 bg-surface-hover/80 rounded border border-default text-xs space-y-1">
                      <span className="font-semibold text-slate uppercase tracking-wider block">Doctor Clinical Notes:</span>
                      <p className="text-ink">{record.doctor_notes}</p>
                    </div>
                  )}

                  {/* Follow-up */}
                  {(record.follow_up_date || record.follow_up_notes) && (
                    <div className="pt-2 border-t border-default/60 flex items-start gap-2 text-xs text-slate">
                      <span className="font-medium text-ink">📌 Follow-up:</span>
                      <span>
                        {record.follow_up_date ? `Recommended on ${record.follow_up_date}. ` : ''}
                        {record.follow_up_notes || ''}
                      </span>
                    </div>
                  )}

                  {/* AI Explainer Box (for Doctors to see what the patient sees) */}
                  {explainError && (
                    <div className="p-3 bg-rose/10 border border-rose/30 text-rose rounded text-xs">
                      ⚠️ {explainError}
                    </div>
                  )}

                  {explanation && (
                    <div className="mt-4 p-4 rounded-lg bg-surface-hover border border-copper/30 space-y-3">
                      <div className="flex items-center justify-between border-b border-default pb-2">
                        <span className="font-display font-semibold text-sm text-copper flex items-center gap-1.5">
                          💡 Patient-Friendly Perspective (AI generated)
                        </span>
                      </div>
                      <p className="text-sm text-ink">{explanation.simple_diagnosis_explanation}</p>
                      {explanation.prescriptions_explanation?.length > 0 && (
                        <div>
                          <span className="text-xs uppercase font-semibold text-slate block mb-1">Medication Plain Notes:</span>
                          <ul className="list-disc pl-5 space-y-1 text-xs text-ink">
                            {explanation.prescriptions_explanation.map((rx, idx) => (
                              <li key={idx}>{rx}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
