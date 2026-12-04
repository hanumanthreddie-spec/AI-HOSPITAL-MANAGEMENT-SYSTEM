import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function MyAvailability() {
  const { user } = useAuth();
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  
  const [doctorId, setDoctorId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [schedule, setSchedule] = useState(
    days.reduce((acc, day) => {
      acc[day] = { isAvailable: day !== 'Sunday', start: '09:00', end: '17:00', maxPatients: 20 };
      return acc;
    }, {})
  );

  useEffect(() => {
    const fetchAvail = async () => {
      try {
        const docRes = await client.get('/doctors');
        const myDoc = docRes.data.data?.find(d => d.user_id === user.id);
        if (myDoc) {
          setDoctorId(myDoc.id);
          const avRes = await client.get(`/doctors/${myDoc.id}/availability`);
          const items = avRes.data.data || [];
          if (items.length > 0) {
            const newSched = days.reduce((acc, day) => {
              const found = items.find(i => i.day_of_week.toUpperCase() === day.toUpperCase());
              if (found) {
                acc[day] = {
                  isAvailable: found.is_active,
                  start: found.start_time.slice(0, 5),
                  end: found.end_time.slice(0, 5),
                  maxPatients: found.max_patients || 20
                };
              } else {
                acc[day] = { isAvailable: false, start: '09:00', end: '17:00', maxPatients: 20 };
              }
              return acc;
            }, {});
            setSchedule(newSched);
          }
        }
      } catch (err) {
        console.error('Error fetching availability', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAvail();
  }, [user]);

  const toggleDay = (day) => {
    setSchedule(prev => ({
      ...prev,
      [day]: { ...prev[day], isAvailable: !prev[day].isAvailable }
    }));
  };

  const handleSave = async () => {
    if (!doctorId) return alert('Doctor profile not found');
    setSaving(true);
    try {
      const payload = Object.entries(schedule)
        .filter(([_, val]) => val.isAvailable)
        .map(([day, val]) => ({
          day_of_week: day.toUpperCase(),
          start_time: `${val.start}:00`,
          end_time: `${val.end}:00`,
          max_patients: parseInt(val.maxPatients) || 20,
          is_active: true
        }));

      await client.put(`/doctors/${doctorId}/availability`, payload);
      alert('Availability schedule saved successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating availability');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display text-ink">My Availability</h1>
        <Button onClick={handleSave} isLoading={saving}>Save Schedule</Button>
      </div>

      <Card>
        {loading ? (
          <div className="py-8 text-center text-slate">Loading schedule...</div>
        ) : (
          <div className="space-y-6">
            {days.map(day => {
              const data = schedule[day];
              return (
                <div key={day} className="flex items-center justify-between py-2 border-b border-default last:border-0">
                  <div className="flex items-center gap-4 w-48">
                    <input 
                      type="checkbox" 
                      checked={data.isAvailable} 
                      onChange={() => toggleDay(day)}
                      className="w-4 h-4 text-sage rounded focus:ring-sage"
                    />
                    <span className={`font-medium ${data.isAvailable ? 'text-ink' : 'text-slate'}`}>{day}</span>
                  </div>
                  
                  {data.isAvailable ? (
                    <div className="flex items-center gap-4">
                      <input 
                        type="time" 
                        value={data.start}
                        onChange={(e) => setSchedule(prev => ({...prev, [day]: {...prev[day], start: e.target.value}}))}
                        className="border border-default rounded px-3 py-1.5 bg-surface text-sm focus:ring-sage" 
                      />
                      <span className="text-slate">to</span>
                      <input 
                        type="time" 
                        value={data.end}
                        onChange={(e) => setSchedule(prev => ({...prev, [day]: {...prev[day], end: e.target.value}}))}
                        className="border border-default rounded px-3 py-1.5 bg-surface text-sm focus:ring-sage" 
                      />
                    </div>
                  ) : (
                    <span className="text-slate text-sm italic w-full text-right">Not Available</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
