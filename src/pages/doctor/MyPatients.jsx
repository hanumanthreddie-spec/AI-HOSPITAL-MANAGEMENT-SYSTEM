import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DataTable from '../../components/ui/DataTable';
import PatientIdBadge from '../../components/ui/PatientIdBadge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function MyPatients() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTreatedPatients = async () => {
      try {
        // 1. Identify current logged-in doctor
        const docRes = await client.get('/doctors');
        const myDoc = docRes.data.data?.find(d => d.user_id === user?.id);

        if (myDoc) {
          // 2. Fetch only appointments and consultations belonging to this doctor
          const [apptsRes, consRes] = await Promise.allSettled([
            client.get(`/appointments/doctor/${myDoc.id}`, { params: { t: Date.now() } }),
            client.get(`/consultations/doctor/${myDoc.id}`, { params: { t: Date.now() } })
          ]);

          const appts = apptsRes.status === 'fulfilled' ? (apptsRes.value.data.data || []) : [];
          const cons = consRes.status === 'fulfilled' ? (consRes.value.data.data || []) : [];

          // 3. Map unique treated patients only
          const patientMap = new Map();

          // From consultations
          cons.forEach(c => {
            if (c.patient_id && !patientMap.has(c.patient_id)) {
              patientMap.set(c.patient_id, {
                rawId: c.patient_id,
                badgeId: c.patient?.patient_id || `PAT-${c.patient_id}`,
                name: c.patient?.user ? `${c.patient.user.first_name} ${c.patient.user.last_name}` : `Patient #${c.patient_id}`,
                gender: c.patient?.gender || 'N/A',
                bloodGroup: c.patient?.blood_group || 'N/A',
                lastVisit: c.consultation_date,
                latestDiagnosis: c.diagnosis || 'Completed checkup',
                totalVisits: 1
              });
            } else if (c.patient_id && patientMap.has(c.patient_id)) {
              const existing = patientMap.get(c.patient_id);
              existing.totalVisits += 1;
              if (new Date(c.consultation_date) > new Date(existing.lastVisit)) {
                existing.lastVisit = c.consultation_date;
                existing.latestDiagnosis = c.diagnosis || existing.latestDiagnosis;
              }
            }
          });

          // From appointments
          appts.forEach(a => {
            if (a.patient_id && !patientMap.has(a.patient_id)) {
              patientMap.set(a.patient_id, {
                rawId: a.patient_id,
                badgeId: a.patient?.patient_id || `PAT-${a.patient_id}`,
                name: a.patient?.user ? `${a.patient.user.first_name} ${a.patient.user.last_name}` : `Patient #${a.patient_id}`,
                gender: a.patient?.gender || 'N/A',
                bloodGroup: a.patient?.blood_group || 'N/A',
                lastVisit: a.appointment_date,
                latestDiagnosis: a.reason || 'Scheduled visit',
                totalVisits: 1
              });
            }
          });

          setPatients(Array.from(patientMap.values()));
        }
      } catch (err) {
        console.error('Failed to load treated patients', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTreatedPatients();
  }, [user]);

  const columns = [
    { 
      header: 'Patient ID', 
      accessor: 'badgeId', 
      render: (row) => <PatientIdBadge id={row.badgeId} /> 
    },
    { 
      header: 'Patient Name', 
      accessor: 'name', 
      render: (row) => <span className="font-medium text-ink">{row.name}</span> 
    },
    { 
      header: 'Gender & Blood', 
      accessor: 'gender', 
      render: (row) => <span className="text-slate text-sm">{row.gender} • <span className="text-rose font-medium">{row.bloodGroup}</span></span> 
    },
    { 
      header: 'Last Consulted', 
      accessor: 'lastVisit', 
      render: (row) => <span className="font-mono text-xs text-ink">{row.lastVisit}</span> 
    },
    { 
      header: 'Latest Diagnosis / Reason', 
      accessor: 'latestDiagnosis', 
      render: (row) => <span className="text-sm text-ink font-medium truncate max-w-xs block">{row.latestDiagnosis}</span> 
    },
    { 
      header: 'Actions', 
      accessor: 'actions',
      render: (row) => (
        <Link to={`/doctor/patients/${row.rawId}/history`}>
          <Button variant="secondary" size="sm">
            View History
          </Button>
        </Link>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display text-ink">My Treated Patients</h1>
        <p className="text-slate text-sm mt-1">Patients you have consulted, treated, or have scheduled appointments with.</p>
      </div>

      <DataTable 
        columns={columns} 
        data={patients} 
        loading={loading} 
        emptyMessage="No patients treated yet. Patients will appear here as soon as appointments or consultations are scheduled." 
      />
    </div>
  );
}
