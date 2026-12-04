import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { getDepartments, updateDepartment, deleteDepartment } from '../../api/departments';
import DataTable from '../../components/ui/DataTable';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';

export default function DepartmentList() {
  const [page, setPage] = useState(1);
  const [editingDept, setEditingDept] = useState(null);
  const [deletingDept, setDeletingDept] = useState(null);
  const [actionError, setActionError] = useState('');

  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const { data, isLoading } = useQuery({
    queryKey: ['departments', page],
    queryFn: () => getDepartments(page, 10),
  });

  const editMutation = useMutation({
    mutationFn: (formData) => updateDepartment(editingDept.id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries(['departments']);
      setEditingDept(null);
    },
    onError: (err) => {
      setActionError(err.response?.data?.message || 'Failed to update department');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteDepartment(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['departments']);
      setDeletingDept(null);
    },
    onError: (err) => {
      setActionError(err.response?.data?.message || 'Failed to remove department');
    }
  });

  const handleOpenEdit = (dept) => {
    setActionError('');
    setEditingDept(dept);
    reset({
      name: dept.name || '',
      code: dept.code || '',
      description: dept.description || '',
      floor: dept.floor || '',
      phone_ext: dept.phone_ext || '',
      is_active: dept.is_active ?? true
    });
  };

  const handleSaveEdit = (formData) => {
    editMutation.mutate(formData);
  };

  const handleConfirmDelete = () => {
    if (deletingDept) {
      deleteMutation.mutate(deletingDept.id);
    }
  };

  const columns = [
    { 
      header: 'Code', 
      accessor: 'code', 
      render: (row) => <span className="font-mono-id text-sm font-semibold text-ink">{row.code}</span> 
    },
    { 
      header: 'Department Name', 
      accessor: 'name', 
      render: (row) => <span className="font-medium text-ink">{row.name}</span> 
    },
    { 
      header: 'Description', 
      accessor: 'description',
      render: (row) => <span className="text-slate text-sm">{row.description || '—'}</span>
    },
    { 
      header: 'Location / Floor', 
      accessor: 'floor',
      render: (row) => <span className="text-ink text-sm font-mono">{row.floor || '—'}</span>
    },
    { 
      header: 'Status', 
      accessor: 'is_active', 
      render: (row) => (
        <Badge variant={row.is_active ? 'sage' : 'slate'}>{row.is_active ? 'Active' : 'Inactive'}</Badge>
      ) 
    },
    { 
      header: 'Actions', 
      accessor: 'actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={() => handleOpenEdit(row)}
          >
            Edit
          </Button>
          <Button 
            variant="danger" 
            size="sm" 
            onClick={() => { setActionError(''); setDeletingDept(row); }}
          >
            Remove
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display text-ink">Departments</h1>
          <p className="text-slate text-sm mt-1">Manage hospital clinical departments, floor assignments, and services.</p>
        </div>
        <Link to="/admin/departments/new">
          <Button>+ Add Department</Button>
        </Link>
      </div>

      <DataTable 
        columns={columns} 
        data={data?.data || []} 
        loading={isLoading} 
        emptyMessage="No departments found. Click '+ Add Department' to create one."
      />

      {/* Edit Department Modal */}
      {editingDept && (
        <Modal 
          isOpen={true} 
          onClose={() => setEditingDept(null)} 
          title={`Edit Department: ${editingDept.name}`}
        >
          <form onSubmit={handleSubmit(handleSaveEdit)} className="p-6 space-y-4">
            {actionError && (
              <div className="p-3 rounded bg-rose/15 border border-rose/30 text-rose text-sm">
                {actionError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <FormField 
                label="Department Name" 
                {...register('name', { required: 'Name is required' })} 
                error={errors.name?.message}
              />
              <FormField 
                label="Department Code" 
                {...register('code', { required: 'Code is required' })} 
                error={errors.code?.message}
              />
            </div>

            <FormField 
              label="Description" 
              type="textarea"
              {...register('description')} 
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField 
                label="Floor / Location" 
                {...register('floor')} 
              />
              <FormField 
                label="Phone Extension" 
                {...register('phone_ext')} 
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-default">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => setEditingDept(null)}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                isLoading={editMutation.isPending}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Department Confirmation Modal */}
      {deletingDept && (
        <Modal 
          isOpen={true} 
          onClose={() => setDeletingDept(null)} 
          title="Remove Department"
        >
          <div className="p-6 space-y-4">
            {actionError && (
              <div className="p-3 rounded bg-rose/15 border border-rose/30 text-rose text-sm">
                {actionError}
              </div>
            )}

            <p className="text-ink text-sm leading-relaxed">
              Are you sure you want to remove the <strong className="text-sage">{deletingDept.name}</strong> ({deletingDept.code}) department?
            </p>
            <p className="text-xs text-slate">
              This will deactivate the department from the hospital directory and new appointment booking.
            </p>

            <div className="flex justify-end gap-3 pt-4 border-t border-default">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => setDeletingDept(null)}
              >
                Cancel
              </Button>
              <Button 
                variant="danger" 
                isLoading={deleteMutation.isPending}
                onClick={handleConfirmDelete}
              >
                Yes, Remove Department
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

