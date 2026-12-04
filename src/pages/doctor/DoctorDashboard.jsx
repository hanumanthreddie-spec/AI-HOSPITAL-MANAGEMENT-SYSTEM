import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import { Link } from 'react-router-dom';

import { useState, useEffect } from 'react';
import client from '../../api/client';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchAppts = async () => {
      try {
        // 1. Get doctor profile for current user
        const docRes = await client.get('/doctors');
        const myDoc = docRes.data.data?.find(d => d.user_id === user.id);
        
        if (myDoc) {
          // 2. Fetch appointments for this specific doctor
          const res = await client.get(`/appointments/doctor/${myDoc.id}`);
          const myAppts = res.data.data || [];
          
          setAppointments(myAppts.map(a => ({
            id: a.id,
            time: a.appointment_time,
            patientName: a.patient?.user?.first_name ? `${a.patient.user.first_name} ${a.patient.user.last_name}` : `Patient #${a.patient_id}`,
            type: a.type || 'Consultation',
            status: a.status,
            date: a.appointment_date
          })));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppts();
  }, [user]);

  const [activeTab, setActiveTab] = useState('pending');

  const pendingAppts = appointments.filter(a => ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS'].includes(a.status));
  const completedAppts = appointments.filter(a => a.status === 'COMPLETED');
  const displayedAppts = activeTab === 'pending' ? pendingAppts : activeTab === 'completed' ? completedAppts : appointments;

  const columns = [
    { header: 'Date', accessor: 'date', render: (row) => <span className="font-mono text-xs text-ink">{row.date}</span> },
    { header: 'Time', accessor: 'time', render: (row) => <span className="font-medium text-ink font-mono text-sm">{row.time}</span> },
    { header: 'Patient', accessor: 'patientName', render: (row) => <span className="font-medium text-ink">{row.patientName}</span> },
    { header: 'Type', accessor: 'type', render: (row) => <span className="text-slate text-sm">{row.type}</span> },
    { header: 'Status', accessor: 'status', render: (row) => <StatusBadge status={row.status} /> },
    { 
      header: 'Actions', 
      accessor: 'actions', 
      render: (row) => (
        <Link to={`/doctor/consultation/${row.id}`}>
          <Button variant={row.status === 'COMPLETED' ? 'secondary' : 'primary'} size="sm">
            {row.status === 'COMPLETED' ? 'View Notes' : row.status === 'IN_PROGRESS' ? 'Resume' : 'Start'}
          </Button>
        </Link>
      ) 
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display text-ink">Good day, Dr. {user?.last_name || user?.username}</h1>
        <p className="text-slate mt-2">You have {pendingAppts.length} pending appointment{pendingAppts.length !== 1 ? 's' : ''} to see.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="justify-center bg-sage/10 border border-sage/30">
          <h3 className="text-sage font-medium mb-1">Completed</h3>
          <p className="text-4xl font-display text-ink">
            {completedAppts.length}
          </p>
        </Card>
        <Card className="justify-center">
          <h3 className="text-slate mb-1">Pending</h3>
          <p className="text-3xl font-display text-ink">
            {pendingAppts.length}
          </p>
        </Card>
        <Card className="justify-center md:col-span-2">
          <h3 className="text-slate mb-1">Total Patients Seen</h3>
          <p className="text-3xl font-display text-ink">
            {new Set(appointments.map(a => a.patientName)).size}
          </p>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-default pb-2">
          <div className="flex gap-4">
            <button 
              onClick={() => setActiveTab('pending')}
              className={`pb-2 font-medium text-sm transition-colors ${activeTab === 'pending' ? 'text-sage border-b-2 border-sage' : 'text-slate hover:text-ink'}`}
            >
              Pending & In-Progress ({pendingAppts.length})
            </button>
            <button 
              onClick={() => setActiveTab('completed')}
              className={`pb-2 font-medium text-sm transition-colors ${activeTab === 'completed' ? 'text-sage border-b-2 border-sage' : 'text-slate hover:text-ink'}`}
            >
              Completed Checkups ({completedAppts.length})
            </button>
            <button 
              onClick={() => setActiveTab('all')}
              className={`pb-2 font-medium text-sm transition-colors ${activeTab === 'all' ? 'text-sage border-b-2 border-sage' : 'text-slate hover:text-ink'}`}
            >
              All ({appointments.length})
            </button>
          </div>
        </div>

        <DataTable columns={columns} data={displayedAppts} emptyMessage={`No ${activeTab} appointments found.`} />
      </div>
    </div>
  );
}
