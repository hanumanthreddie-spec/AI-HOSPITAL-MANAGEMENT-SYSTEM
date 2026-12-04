import client from './client';

/**
 * AI Medical Record Explainer:
 * Translates clinical notes, diagnoses, and prescriptions into comforting, patient-friendly language.
 *
 * @param {number} consultationId - The consultation/visit ID
 * @param {string} language - Target language (e.g., 'English', 'Hindi', 'Spanish')
 */
export const explainMedicalRecord = (consultationId, language = 'English') =>
  client.post('/ai/explain-record', {
    consultation_id: consultationId,
    language,
  });

/**
 * AI Clinical Summary Generator:
 * Generates longitudinal clinical summary for a specific patient file.
 * Used by:
 * - Patients: for their own longitudinal record briefing.
 * - Doctors: for examining an individual patient's comprehensive medical trajectory.
 *
 * @param {number} patientId - The patient database primary ID
 * @param {number} maxConsultations - Maximum historical visits to synthesize
 */
export const generatePatientSummary = (patientId, maxConsultations = 20) =>
  client.post(`/ai/patient/${patientId}/summary`, {
    max_consultations: maxConsultations,
  });
