import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function MyAppointments() {
  const [activeTab, setActiveTab] = useState('upcoming');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const pRes = await client.get('/patients/me', { params: { t: Date.now() } });
        const patientData = pRes.data.data;
        if (patientData) {
          const apptRes = await client.get(`/appointments/patient/${patientData.id}`, { params: { t: Date.now() } });
          setAppointments(apptRes.data.data || []);
        }
      } catch (err) {
        console.error('Failed to fetch appointments', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  const data = activeTab === 'upcoming' 
    ? appointments.filter(a => ['SCHEDULED', 'CONFIRMED'].includes(a.status))
    : appointments.filter(a => !['SCHEDULED', 'CONFIRMED'].includes(a.status));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-display text-ink">My Appointments</h1>

      <div className="flex gap-4 border-b border-default pb-2">
        <button 
          onClick={() => setActiveTab('upcoming')}
          className={`pb-2 font-medium ${activeTab === 'upcoming' ? 'text-sage border-b-2 border-sage' : 'text-slate hover:text-ink'}`}
        >
          Upcoming
        </button>
        <button 
          onClick={() => setActiveTab('past')}
          className={`pb-2 font-medium ${activeTab === 'past' ? 'text-sage border-b-2 border-sage' : 'text-slate hover:text-ink'}`}
        >
          Past
        </button>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12 text-slate bg-surface border border-default rounded-lg">Loading...</div>
        ) : data.length === 0 ? (
          <div className="text-center py-12 text-slate bg-surface border border-default rounded-lg">
            No appointments found.
          </div>
        ) : (
          data.map(apt => (
            <Card key={apt.id} className="flex flex-row items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-ink">
                  Dr. {apt.doctor?.user?.last_name || 'Unknown'} 
                  <span className="text-sm font-normal text-slate">• {apt.department?.name || 'Department'}</span>
                </h3>
                <p className="text-slate mt-1">{apt.appointment_date} at {apt.appointment_time}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusBadge status={apt.status} />
                {activeTab === 'upcoming' && (
                  <Button variant="ghost" size="sm" className="text-rose hover:text-rose hover:bg-rose hover:bg-opacity-10 mt-2">
                    Cancel Appointment
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
