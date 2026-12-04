import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import DataTable from '../../components/ui/DataTable';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/ui/StatusBadge';
import PatientIdBadge from '../../components/ui/PatientIdBadge';
import Button from '../../components/ui/Button';
import { useState, useEffect } from 'react';
import client from '../../api/client';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState([
    { label: 'Total Patients', value: '0', type: 'large' },
    { label: 'Total Doctors', value: '0', type: 'medium' },
    { label: "Total Appointments", value: '0', type: 'medium' },
  ]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ptsRes, docRes, apptRes] = await Promise.all([
          client.get('/patients'),
          client.get('/doctors'),
          client.get('/appointments')
        ]);
        
        const pts = ptsRes.data.data || [];
        const docs = docRes.data.data || [];
        const appts = apptRes.data.data || [];

        setStats([
          { label: 'Total Patients', value: pts.length.toString(), type: 'large' },
          { label: 'Total Doctors', value: docs.length.toString(), type: 'medium' },
          { label: "Total Appointments", value: appts.length.toString(), type: 'medium' },
        ]);

        const formattedAppts = appts.slice(0, 5).map(a => ({
          id: a.appointment_id || `APT-${a.id}`,
          patientId: a.patient?.patient_id || `PAT-${a.patient_id}`,
          patientName: a.patient?.user?.first_name ? `${a.patient.user.first_name} ${a.patient.user.last_name}` : `Patient #${a.patient_id}`,
          doctor: a.doctor?.user?.first_name ? `Dr. ${a.doctor.user.first_name} ${a.doctor.user.last_name}` : `Doctor #${a.doctor_id}`,
          time: a.appointment_time,
          status: a.status
        }));
        setAppointments(formattedAppts);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const columns = [
    { header: 'Patient', accessor: 'patientName', render: (row) => (
      <div>
        <div className="font-medium text-ink">{row.patientName}</div>
        <PatientIdBadge id={row.patientId} className="mt-1" />
      </div>
    )},
    { header: 'Doctor', accessor: 'doctor', render: (row) => <span className="text-ink">{row.doctor}</span> },
    { header: 'Time', accessor: 'time', render: (row) => <span className="text-ink font-mono text-sm">{row.time}</span> },
    { header: 'Status', accessor: 'status', render: (row) => <StatusBadge status={row.status} /> }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display text-ink">Good day, {user?.first_name || 'Admin'}</h1>
        <p className="text-slate mt-2">Here's what's happening at your hospital today.</p>
      </div>

      {/* Asymmetric grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="md:col-span-2 bg-sage/10 border border-sage/30 justify-center">
          <h3 className="text-sage font-medium mb-1">Total Patients</h3>
          <p className="text-4xl font-display text-ink">{loading ? '...' : stats[0].value}</p>
        </Card>
        <Card className="justify-center">
          <h3 className="text-slate mb-1">Total Doctors</h3>
          <p className="text-3xl font-display text-ink">{loading ? '...' : stats[1].value}</p>
        </Card>
        <Card className="justify-center">
          <h3 className="text-slate mb-1">Total Appointments</h3>
          <p className="text-3xl font-display text-ink">{loading ? '...' : stats[2].value}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-medium text-ink">Today's Appointments</h2>
            <Link to="/admin/appointments" className="text-sm text-sage hover:underline">View All</Link>
          </div>
          <DataTable columns={columns} data={appointments} />
        </div>
        
        <div className="space-y-4">
          <h2 className="text-xl font-medium text-ink">Quick Actions</h2>
          <Card className="p-4 space-y-3">
            <Link to="/admin/doctors/new">
              <Button variant="secondary" className="w-full justify-start">
                + Add New Doctor
              </Button>
            </Link>
            <Link to="/admin/departments/new">
              <Button variant="secondary" className="w-full justify-start">
                + Add Department
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
