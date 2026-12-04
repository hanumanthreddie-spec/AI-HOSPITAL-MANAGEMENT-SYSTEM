import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { createDoctor } from '../../api/doctors';
import { getDepartments } from '../../api/departments';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';

export default function DoctorCreate() {
  const { register, handleSubmit } = useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { data: departmentsData } = useQuery({
    queryKey: ['departments', 1],
    queryFn: () => getDepartments(1, 100),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    setErrorMessage('');
    try {
      // API expects flat object, but form might nest user fields if using "user.fieldname"
      const payload = {
        ...data,
        ...data.user,
        department_id: parseInt(data.department_id),
        consultation_fee: parseFloat(data.consultation_fee),
        experience_years: parseInt(data.experience_years || 0),
        qualification: data.qualification || data.qualifications || null,
        license_number: data.license_number?.trim() || `MED-${Date.now().toString().slice(-6)}`
      };
      delete payload.user;
      delete payload.qualifications;
      
      await createDoctor(payload);
      navigate('/admin/doctors');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.detail || 'Error creating doctor. Please check all fields.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  const rawDepts = Array.isArray(departmentsData?.data)
    ? departmentsData.data
    : Array.isArray(departmentsData)
    ? departmentsData
    : [];

  const deptOptions = [{ value: '', label: 'Select Department' }].concat(
    rawDepts.map(d => ({ value: d.id, label: d.name }))
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-display text-ink">Add New Doctor</h1>
      
      <Card>
        {errorMessage && (
          <div className="mb-4 p-3 bg-rose/10 border border-rose/30 text-rose rounded-lg text-sm flex items-center gap-2">
            <span>⚠️</span>
            <span>{errorMessage}</span>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          <div>
            <h3 className="text-lg font-medium text-ink mb-4 pb-2 border-b border-default">Account Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="First Name" {...register('user.first_name', { required: true })} />
              <FormField label="Last Name" {...register('user.last_name', { required: true })} />
              <FormField label="Username" {...register('user.username', { required: true })} />
              <FormField label="Email" type="email" {...register('user.email', { required: true })} />
              <FormField label="Password" type="password" {...register('user.password', { required: true })} />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-ink mb-4 pb-2 border-b border-default">Professional Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Department" type="select" options={deptOptions} {...register('department_id', { required: true })} />
              <FormField label="Specialization" placeholder="e.g. Cardiologist" {...register('specialization', { required: true })} />
              <FormField label="Qualifications" placeholder="e.g. MBBS, MD (Cardiology)" {...register('qualification')} />
              <FormField label="Experience (Years)" type="number" {...register('experience_years')} />
              <FormField label="Medical License Number" placeholder="e.g. MED-12345" {...register('license_number', { required: true })} />
              <FormField label="Consultation Fee ($)" type="number" step="0.01" {...register('consultation_fee', { required: true })} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-default">
            <Button type="button" variant="ghost" onClick={() => navigate('/admin/doctors')}>Cancel</Button>
            <Button type="submit" isLoading={loading}>Add Doctor</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

