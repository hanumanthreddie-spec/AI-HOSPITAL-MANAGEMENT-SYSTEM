import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { createPatient } from '../../api/patients';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';

export default function PatientCreate() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await createPatient(data);
      navigate('/admin/patients');
    } catch (err) {
      alert('Error creating patient');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-display text-ink">Register New Patient</h1>
      
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          <div>
            <h3 className="text-lg font-medium text-ink mb-4 pb-2 border-b border-default">Account Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="First Name" {...register('user.first_name', { required: true })} />
              <FormField label="Last Name" {...register('user.last_name', { required: true })} />
              <FormField label="Username" {...register('user.username', { required: true })} />
              <FormField label="Email" type="email" {...register('user.email', { required: true })} />
              <FormField label="Phone" {...register('user.phone')} />
              <FormField label="Password" type="password" {...register('user.password', { required: true })} />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-ink mb-4 pb-2 border-b border-default">Patient Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField label="Date of Birth" type="date" {...register('date_of_birth', { required: true })} />
              <FormField label="Gender" type="select" options={[
                { value: '', label: 'Select' },
                { value: 'MALE', label: 'Male' },
                { value: 'FEMALE', label: 'Female' },
                { value: 'OTHER', label: 'Other' },
              ]} {...register('gender', { required: true })} />
              <FormField label="Blood Group" type="select" options={[
                { value: '', label: 'Select' },
                { value: 'A+', label: 'A+' },
                { value: 'O+', label: 'O+' },
                { value: 'B+', label: 'B+' },
                { value: 'AB+', label: 'AB+' },
              ]} {...register('blood_group')} />
            </div>
            <div className="mt-4">
              <FormField label="Address" type="textarea" {...register('address')} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-default">
            <Button type="button" variant="ghost" onClick={() => navigate('/admin/patients')}>Cancel</Button>
            <Button type="submit" isLoading={loading}>Register Patient</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
