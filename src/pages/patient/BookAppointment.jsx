import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StepIndicator from '../../components/ui/StepIndicator';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function BookAppointment() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [patient, setPatient] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  
  const [selectedDept, setSelectedDept] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  useEffect(() => {
    // Load patient profile and departments independently
    const init = async () => {
      try {
        const pRes = await client.get('/patients/me');
        setPatient(pRes.data.data);
      } catch (err) {
        console.error('Error fetching patient profile:', err);
      }

      try {
        const dRes = await client.get('/departments');
        setDepartments(dRes.data.data || []);
      } catch (err) {
        console.error('Error fetching departments:', err);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (selectedDept) {
      client.get('/doctors').then(res => {
        const allDocs = res.data.data || [];
        setDoctors(allDocs.filter(d => d.department_id === selectedDept.id));
      });
    }
  }, [selectedDept]);

  const steps = [
    { label: 'Department' },
    { label: 'Doctor' },
    { label: 'Time Slot' },
    { label: 'Confirm' }
  ];

  const handleNext = () => setStep(s => Math.min(s + 1, 3));
  const handlePrev = () => setStep(s => Math.max(s - 1, 0));
  
  const handleBook = async () => {
    if (!patient) return alert('Patient profile not found!');
    
    // Calculate a mock end time 30 mins later
    const [h, m] = selectedTime.split(':');
    let endH = parseInt(h);
    let endM = parseInt(m) + 30;
    if (endM >= 60) { endM -= 60; endH += 1; }
    const endTime = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}:00`;
    
    // Tomorrow's date
    const tmr = new Date();
    tmr.setDate(tmr.getDate() + 1);
    const dateStr = tmr.toISOString().split('T')[0];

    try {
      await client.post('/appointments', {
        patient_id: patient.id,
        doctor_id: selectedDoctor.id,
        department_id: selectedDept.id,
        appointment_date: dateStr,
        appointment_time: `${selectedTime}:00`,
        end_time: endTime,
        reason: 'General Checkup',
        type: 'IN_PERSON'
      });
      alert('Appointment booked successfully!');
      navigate('/patient/appointments');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to book');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-2xl font-display text-ink">Book an Appointment</h1>
      
      <StepIndicator steps={steps} currentStep={step} />

      <Card className="min-h-[400px]">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-medium mb-4">Select Department</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {departments.length === 0 && <p className="text-slate">No departments available.</p>}
              {departments.map(dept => (
                <button key={dept.id} onClick={() => { setSelectedDept(dept); handleNext(); }} className="p-4 border border-default rounded-lg hover:border-sage hover:bg-surface-hover text-left transition-colors">
                  <div className="font-medium text-ink">{dept.name}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-medium mb-4">Select Doctor in {selectedDept?.name}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {doctors.length === 0 && <p className="text-slate">No doctors available in this department.</p>}
              {doctors.map(doc => (
                <button key={doc.id} onClick={() => { setSelectedDoctor(doc); handleNext(); }} className="flex gap-4 p-4 border border-default rounded-lg hover:border-sage hover:bg-surface-hover text-left transition-colors">
                  <div className="w-12 h-12 bg-sage bg-opacity-20 rounded-full flex items-center justify-center text-sage font-bold">
                    {doc.user?.first_name?.[0] || 'D'}
                  </div>
                  <div>
                    <div className="font-medium text-ink">Dr. {doc.user?.last_name || doc.id}</div>
                    <div className="text-sm text-slate">{doc.specialization} • Rs. {doc.consultation_fee}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-medium mb-4">Select Time Slot (Tomorrow)</h2>
            <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
              {['09:00', '09:30', '10:00', '11:00', '14:00', '15:30'].map(time => (
                <button key={time} onClick={() => { setSelectedTime(time); handleNext(); }} className="py-2 text-center border border-default rounded-lg hover:border-sage hover:bg-surface-hover text-sm font-medium transition-colors">
                  {time}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-medium mb-4">Confirm Appointment</h2>
            <div className="bg-surface-hover p-6 rounded-lg space-y-4">
              <div className="flex justify-between border-b border-default pb-2">
                <span className="text-slate">Department</span>
                <span className="font-medium">{selectedDept?.name}</span>
              </div>
              <div className="flex justify-between border-b border-default pb-2">
                <span className="text-slate">Doctor</span>
                <span className="font-medium">Dr. {selectedDoctor?.user?.last_name}</span>
              </div>
              <div className="flex justify-between border-b border-default pb-2">
                <span className="text-slate">Time</span>
                <span className="font-medium">Tomorrow, {selectedTime}</span>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="secondary" onClick={handlePrev}>Back</Button>
              <Button onClick={handleBook}>Confirm Booking</Button>
            </div>
          </div>
        )}

        {step < 3 && (
          <div className="flex justify-start pt-6 border-t border-default mt-6">
            {step > 0 && <Button variant="secondary" onClick={handlePrev}>Back</Button>}
          </div>
        )}
      </Card>
    </div>
  );
}
