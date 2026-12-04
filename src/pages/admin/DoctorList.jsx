import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getDoctors } from '../../api/doctors';
import DataTable from '../../components/ui/DataTable';
import Button from '../../components/ui/Button';

export default function DoctorList() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['doctors', page],
    queryFn: () => getDoctors(page, 10),
  });

  const columns = [
    { 
      header: 'Doctor ID', 
      accessor: 'doctor_id',
      render: (row) => <span className="font-mono-id text-sm font-semibold">{row.doctor_id || `DOC-${row.id}`}</span>
    },
    { 
      header: 'Name', 
      accessor: 'name',
      render: (row) => <span className="font-medium">Dr. {row.user?.first_name} {row.user?.last_name}</span>
    },
    { 
      header: 'Department', 
      accessor: 'department',
      render: (row) => row.department?.name || 'N/A'
    },
    { header: 'Specialization', accessor: 'specialization' },
    { header: 'Fee', accessor: 'consultation_fee', render: (row) => `$${row.consultation_fee}` },
    { 
      header: 'Actions', 
      accessor: 'actions',
      render: (row) => (
        <Link to={`/admin/doctors/${row.id}`} className="text-sage hover:underline text-sm font-medium">
          View Profile
        </Link>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display text-ink">Doctors</h1>
        <Link to="/admin/doctors/new">
          <Button>Add Doctor</Button>
        </Link>
      </div>

      <DataTable 
        columns={columns} 
        data={data?.data || []} 
        loading={isLoading} 
      />
    </div>
  );
}

