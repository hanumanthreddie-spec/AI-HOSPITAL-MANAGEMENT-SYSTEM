import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getPatient } from '../../api/patients';
import Card from '../../components/ui/Card';
import PatientIdBadge from '../../components/ui/PatientIdBadge';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function PatientView() {
  const { id } = useParams();
  const { data: response, isLoading } = useQuery({
    queryKey: ['patient', id],
    queryFn: () => getPatient(id),
  });

  const patient = response?.data || response;

  if (isLoading) return <div className="flex justify-center p-12"><LoadingSpinner /></div>;
  if (!patient || !patient.user) return <div className="p-8 text-center text-slate">Patient not found</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-display text-ink">{patient.user?.first_name} {patient.user?.last_name}</h1>
          <PatientIdBadge id={patient.patient_id || `PAT-${patient.id}`} className="mt-2" />
        </div>
        <div className="flex gap-2">
          <Badge variant={patient.status === 'ACTIVE' ? 'sage' : 'slate'}>{patient.status || 'ACTIVE'}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="Personal Info" className="md:col-span-2">
          <div className="grid grid-cols-2 gap-y-4 gap-x-8">
            <div>
              <div className="text-sm text-slate">Email</div>
              <div className="font-medium">{patient.user.email}</div>
            </div>
            <div>
              <div className="text-sm text-slate">Phone</div>
              <div className="font-medium">{patient.user.phone || 'N/A'}</div>
            </div>
            <div>
              <div className="text-sm text-slate">Date of Birth</div>
              <div className="font-medium">{patient.date_of_birth}</div>
            </div>
            <div>
              <div className="text-sm text-slate">Gender</div>
              <div className="font-medium">{patient.gender}</div>
            </div>
            <div>
              <div className="text-sm text-slate">Blood Group</div>
              <div className="font-medium">{patient.blood_group || 'N/A'}</div>
            </div>
            <div className="col-span-2">
              <div className="text-sm text-slate">Address</div>
              <div className="font-medium">{patient.address || 'N/A'}</div>
            </div>
          </div>
        </Card>

        <Card title="Allergies">
          {patient.allergies?.length > 0 ? (
            <ul className="list-disc pl-5 space-y-1 text-ink">
              {patient.allergies.map((a, i) => <li key={i}>{a}</li>)}
            </ul>
          ) : (
            <p className="text-slate italic text-sm">No known allergies</p>
          )}
        </Card>
      </div>
    </div>
  );
}
