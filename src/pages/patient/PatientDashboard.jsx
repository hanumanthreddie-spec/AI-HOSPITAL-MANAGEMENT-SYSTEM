import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useState, useEffect } from 'react';
import client from '../../api/client';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await client.get('/patients/me', { params: { t: Date.now() } });
        const patientData = profileRes.data.data;
        setPatient(patientData);
        
        if (patientData) {
          const apptRes = await client.get(`/appointments/patient/${patientData.id}`, { params: { t: Date.now() } });
          setAppointments(apptRes.data.data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const upcomingAppt = appointments.find(a => ['SCHEDULED', 'CONFIRMED'].includes(a.status));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display text-ink">Hello, {user?.first_name || 'Patient'}</h1>
        <p className="text-slate mt-2">Welcome back to your health portal.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-sage bg-opacity-5 border-sage border-opacity-20">
          <h3 className="text-sage font-medium mb-4">Upcoming Appointment</h3>
          {loading ? (
            <p>Loading...</p>
          ) : upcomingAppt ? (
            <div className="flex justify-between items-center">
              <div>
                <p className="text-2xl font-display text-ink">{upcomingAppt.appointment_date}, {upcomingAppt.appointment_time}</p>
                <p className="text-slate mt-1">Doctor #{upcomingAppt.doctor_id} • {upcomingAppt.type}</p>
              </div>
              <Link to="/patient/appointments">
                <Button>View Details</Button>
              </Link>
            </div>
          ) : (
             <div className="flex justify-between items-center">
              <div>
                <p className="text-xl text-slate mt-1">No upcoming appointments.</p>
              </div>
            </div>
          )}
        </Card>

        <Card title="Quick Actions" className="flex flex-col gap-3">
          <Link to="/patient/book">
            <Button className="w-full">Book Appointment</Button>
          </Link>
          <Link to="/patient/history">
            <Button variant="secondary" className="w-full">View Medical History</Button>
          </Link>
        </Card>
      </div>
      
      <div>
        <h2 className="text-xl font-medium text-ink mb-4">Recent Health Records</h2>
        <Card>
          <div className="text-center py-8">
            <p className="text-slate">No recent records available.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
