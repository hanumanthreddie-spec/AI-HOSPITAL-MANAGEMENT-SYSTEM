import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getPatients } from '../../api/patients';
import DataTable from '../../components/ui/DataTable';
import Button from '../../components/ui/Button';
import PatientIdBadge from '../../components/ui/PatientIdBadge';
import Badge from '../../components/ui/Badge';
import FormField from '../../components/ui/FormField';

export default function PatientList() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['patients', page],
    queryFn: () => getPatients(page, 10),
  });

  const columns = [
    { 
      header: 'Patient ID', 
      accessor: 'id', 
      render: (row) => <PatientIdBadge id={row.patient_id || `PAT-${row.id}`} /> 
    },
    { 
      header: 'Name', 
      accessor: 'name',
      render: (row) => `${row.user?.first_name} ${row.user?.last_name}`
    },
    { header: 'Gender', accessor: 'gender' },
    { header: 'Blood Group', accessor: 'blood_group', render: (row) => <Badge>{row.blood_group}</Badge> },
    { 
      header: 'Actions', 
      accessor: 'actions',
      render: (row) => (
        <Link to={`/admin/patients/${row.id}`} className="text-sage hover:underline text-sm font-medium">
          View Profile
        </Link>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display text-ink">Patients</h1>
          <p className="text-xs text-slate mt-0.5">Directory of registered hospital patients</p>
        </div>
      </div>

      <div className="flex gap-4 items-end bg-surface p-4 border border-default rounded-lg">
        <FormField label="Search" placeholder="Search by name, ID or phone..." className="flex-1" />
        <Button variant="secondary">Search</Button>
      </div>

      <DataTable 
        columns={columns} 
        data={data?.data || []} 
        loading={isLoading} 
      />
    </div>
  );
}

