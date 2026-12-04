import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAppointments } from '../../api/appointments';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import FormField from '../../components/ui/FormField';

export default function AppointmentList() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  
  const { data, isLoading } = useQuery({
    queryKey: ['appointments', page, status],
    queryFn: () => getAppointments({ page, size: 10, status: status || undefined }),
  });

  const columns = [
    { header: 'ID', accessor: 'id', render: (row) => <span className="font-mono-id text-sm text-ink">{row.appointment_id || `APT-${row.id}`}</span> },
    { 
      header: 'Patient', 
      accessor: 'patient',
      render: (row) => <span className="font-medium text-ink">{row.patient?.user?.first_name ? `${row.patient.user.first_name} ${row.patient.user.last_name}` : `Patient #${row.patient_id}`}</span>
    },
    { 
      header: 'Doctor', 
      accessor: 'doctor',
      render: (row) => <span className="text-ink">{row.doctor?.user?.first_name ? `Dr. ${row.doctor.user.first_name} ${row.doctor.user.last_name}` : `Doctor #${row.doctor_id}`}</span>
    },
    { header: 'Date', accessor: 'appointment_date', render: (row) => <span className="font-mono text-sm text-ink">{row.appointment_date}</span> },
    { header: 'Time', accessor: 'appointment_time', render: (row) => <span className="font-mono text-sm text-ink">{row.appointment_time}</span> },
    { header: 'Status', accessor: 'status', render: (row) => <StatusBadge status={row.status} /> }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display text-ink">Appointments</h1>
      </div>

      <div className="flex gap-4 items-end bg-surface p-4 border border-default rounded-lg">
        <FormField 
          label="Filter by Status" 
          type="select" 
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={[
            { value: '', label: 'All' },
            { value: 'SCHEDULED', label: 'Scheduled' },
            { value: 'CONFIRMED', label: 'Confirmed' },
            { value: 'IN_PROGRESS', label: 'In Progress' },
            { value: 'COMPLETED', label: 'Completed' },
            { value: 'CANCELLED', label: 'Cancelled' },
          ]}
        />
      </div>

      <DataTable 
        columns={columns} 
        data={data?.data || []} 
        loading={isLoading} 
      />
    </div>
  );
}

