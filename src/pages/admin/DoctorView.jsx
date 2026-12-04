import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getDoctor } from '../../api/doctors';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function DoctorView() {
  const { id } = useParams();
  const { data: response, isLoading } = useQuery({
    queryKey: ['doctor', id],
    queryFn: () => getDoctor(id),
  });

  const doctor = response?.data || response;

  if (isLoading) return <div className="flex justify-center p-12"><LoadingSpinner /></div>;
  if (!doctor || !doctor.user) return <div className="p-8 text-center text-slate">Doctor not found</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-display text-ink">Dr. {doctor.user?.first_name} {doctor.user?.last_name}</h1>
          <p className="text-slate mt-1">{doctor.department?.name} • {doctor.specialization}</p>
        </div>
        <Badge variant={doctor.status === 'ACTIVE' ? 'sage' : 'slate'}>{doctor.status || 'ACTIVE'}</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="Professional Details" className="md:col-span-2">
          <div className="grid grid-cols-2 gap-y-4 gap-x-8">
            <div>
              <div className="text-sm text-slate">Email</div>
              <div className="font-medium">{doctor.user.email}</div>
            </div>
            <div>
              <div className="text-sm text-slate">Qualifications</div>
              <div className="font-medium">{doctor.qualification || doctor.qualifications || 'N/A'}</div>
            </div>
            <div>
              <div className="text-sm text-slate">Experience</div>
              <div className="font-medium">{doctor.experience_years || 0} Years</div>
            </div>
            <div>
              <div className="text-sm text-slate">License Number</div>
              <div className="font-medium">{doctor.license_number || 'N/A'}</div>
            </div>
            <div>
              <div className="text-sm text-slate">Consultation Fee</div>
              <div className="font-medium">${doctor.consultation_fee}</div>
            </div>
          </div>
        </Card>

        <Card title="Availability">
          <p className="text-sm text-slate italic">Availability schedule will be shown here.</p>
        </Card>
      </div>
    </div>
  );
}
