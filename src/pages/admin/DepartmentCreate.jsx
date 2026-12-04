import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { createDepartment } from '../../api/departments';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';

export default function DepartmentCreate() {
  const { register, handleSubmit } = useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await createDepartment(data);
      navigate('/admin/departments');
    } catch (err) {
      alert('Error creating department');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-display text-ink">Add Department</h1>
      
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Department Name" {...register('name', { required: true })} />
          <FormField label="Department Code" {...register('code', { required: true })} />
          <FormField label="Description" type="textarea" {...register('description')} />
          
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Floor/Location" {...register('floor')} />
            <FormField label="Phone Extension" {...register('phone_ext')} />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-default">
            <Button type="button" variant="ghost" onClick={() => navigate('/admin/departments')}>Cancel</Button>
            <Button type="submit" isLoading={loading}>Save</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
