import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import Modal from '../../components/ui/Modal';
import client from '../../api/client';

export default function MyProfile() {
  const { user } = useAuth();
  const [patient, setPatient] = useState(null);
  const [allergies, setAllergies] = useState([]);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [insurance, setInsurance] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [allergyModal, setAllergyModal] = useState(false);
  const [allergyForm, setAllergyForm] = useState({ allergy: '', severity: 'MILD', notes: '' });
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [city, setCity] = useState('');
  const [emergencyForm, setEmergencyForm] = useState({ name: '', phone: '', relationship: '', is_primary: true });
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [savingContact, setSavingContact] = useState(false);

  const fetchProfileData = async () => {
    try {
      const pRes = await client.get('/patients/me', { params: { t: Date.now() } });
      const pData = pRes.data.data;
      setPatient(pData);
      if (pData) {
        setPhone(pData.user?.phone || user?.phone || '');
        setGender(pData.gender || '');
        setBloodGroup(pData.blood_group || '');
        setDateOfBirth(pData.date_of_birth || '');
        setCity(pData.city || '');
        const [allRes, ecRes, insRes] = await Promise.allSettled([
          client.get(`/patients/${pData.id}/allergies`),
          client.get(`/patients/${pData.id}/emergency-contacts`),
          client.get(`/patients/${pData.id}/insurance`)
        ]);
        if (allRes.status === 'fulfilled') setAllergies(allRes.value.data.data || []);
        if (ecRes.status === 'fulfilled') setEmergencyContacts(ecRes.value.data.data || []);
        if (insRes.status === 'fulfilled') setInsurance(insRes.value.data.data || null);
      }
    } catch (err) {
      console.error('Failed to load profile details', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleUpdateProfile = async () => {
    if (!patient) return;
    setUpdatingProfile(true);
    try {
      // 1. Update phone in user account if changed
      await client.put('/auth/profile', { phone });

      // 2. Update patient medical metadata (gender, blood_group, date_of_birth, city)
      await client.put(`/patients/${patient.id}`, {
        gender: gender || null,
        blood_group: bloodGroup || null,
        date_of_birth: dateOfBirth || null,
        city: city || null
      });

      alert('Profile and medical details updated successfully!');
      fetchProfileData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update details');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleAddAllergy = async (e) => {
    e.preventDefault();
    if (!patient || !allergyForm.allergy) return;
    try {
      await client.post(`/patients/${patient.id}/allergies`, allergyForm);
      setAllergyModal(false);
      setAllergyForm({ allergy: '', severity: 'MILD', notes: '' });
      fetchProfileData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add allergy');
    }
  };

  const handleDeleteAllergy = async (allergyId) => {
    if (!patient) return;
    try {
      await client.delete(`/patients/${patient.id}/allergies/${allergyId}`);
      fetchProfileData();
    } catch (err) {
      alert('Failed to delete allergy');
    }
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    if (!patient || !emergencyForm.name || !emergencyForm.phone) return alert('Name and Phone are required');
    setSavingContact(true);
    try {
      await client.post(`/patients/${patient.id}/emergency-contacts`, emergencyForm);
      alert('Emergency contact added successfully!');
      setEmergencyForm({ name: '', phone: '', relationship: '', is_primary: true });
      fetchProfileData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add emergency contact');
    } finally {
      setSavingContact(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-slate">Loading patient profile...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-display text-ink">My Profile</h1>
      
      <Card title="Personal Information & Clinical Metadata">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="First Name" defaultValue={patient?.user?.first_name || user?.first_name} disabled />
            <FormField label="Last Name" defaultValue={patient?.user?.last_name || user?.last_name} disabled />
            <FormField label="Email" defaultValue={patient?.user?.email || user?.email} disabled />
            <FormField 
              label="Phone Number" 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              placeholder="+1 (555) 000-0000"
            />
          </div>

          <div className="pt-3 border-t border-default/60">
            <h4 className="text-sm font-semibold text-ink mb-3 flex items-center gap-2">
              <span>🩺</span>
              <span>Clinical Metadata (Visible to your Attending Doctors)</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField 
                label="Gender" 
                type="select" 
                value={gender} 
                onChange={(e) => setGender(e.target.value)}
                options={[
                  { value: '', label: 'Select Gender' },
                  { value: 'MALE', label: 'Male' },
                  { value: 'FEMALE', label: 'Female' },
                  { value: 'OTHER', label: 'Other' }
                ]}
              />

              <FormField 
                label="Blood Group" 
                type="select" 
                value={bloodGroup} 
                onChange={(e) => setBloodGroup(e.target.value)}
                options={[
                  { value: '', label: 'Select Blood Group' },
                  { value: 'A+', label: 'A+' },
                  { value: 'A-', label: 'A-' },
                  { value: 'B+', label: 'B+' },
                  { value: 'B-', label: 'B-' },
                  { value: 'AB+', label: 'AB+' },
                  { value: 'AB-', label: 'AB-' },
                  { value: 'O+', label: 'O+' },
                  { value: 'O-', label: 'O-' }
                ]}
              />

              <FormField 
                label="Date of Birth" 
                type="date" 
                value={dateOfBirth} 
                onChange={(e) => setDateOfBirth(e.target.value)} 
              />
            </div>

            <div className="mt-4">
              <FormField 
                label="City / Location" 
                placeholder="e.g. New York, Mumbai" 
                value={city} 
                onChange={(e) => setCity(e.target.value)} 
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={handleUpdateProfile} isLoading={updatingProfile}>
              Save Profile & Clinical Details
            </Button>
          </div>
        </div>
      </Card>

      <Card title="Allergies">
        <div className="space-y-3">
          {allergies.length === 0 ? (
            <div className="p-4 bg-surface-hover rounded-md text-slate text-sm">
              No allergies recorded.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {allergies.map(a => (
                <div key={a.id} className="flex justify-between items-center p-3 border border-default rounded-lg bg-surface">
                  <div>
                    <span className="font-medium text-ink block">{a.allergy}</span>
                    <span className="text-xs text-rose font-medium uppercase">{a.severity}</span>
                  </div>
                  <Button size="sm" variant="ghost" className="text-rose hover:bg-rose hover:bg-opacity-10" onClick={() => handleDeleteAllergy(a.id)}>
                    ✕
                  </Button>
                </div>
              ))}
            </div>
          )}
          <Button variant="secondary" size="sm" onClick={() => setAllergyModal(true)} className="mt-2">
            + Add Allergy
          </Button>
        </div>
      </Card>

      <Card title="Emergency Contacts">
        <div className="space-y-4">
          {emergencyContacts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {emergencyContacts.map(c => (
                <div key={c.id} className="p-3 border border-default rounded-lg bg-surface-hover">
                  <span className="font-medium text-ink block">{c.name} ({c.relationship || 'Contact'})</span>
                  <span className="text-sm text-slate">{c.phone}</span>
                </div>
              ))}
            </div>
          )}
          <form onSubmit={handleSaveContact} className="space-y-4 pt-2 border-t border-default">
            <h4 className="text-sm font-medium text-ink">Add New Contact</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <FormField 
                label="Name" 
                placeholder="Contact Name" 
                value={emergencyForm.name} 
                onChange={(e) => setEmergencyForm({ ...emergencyForm, name: e.target.value })} 
                required 
              />
              <FormField 
                label="Phone" 
                placeholder="Contact Phone" 
                value={emergencyForm.phone} 
                onChange={(e) => setEmergencyForm({ ...emergencyForm, phone: e.target.value })} 
                required 
              />
              <FormField 
                label="Relationship" 
                placeholder="e.g. Spouse" 
                value={emergencyForm.relationship} 
                onChange={(e) => setEmergencyForm({ ...emergencyForm, relationship: e.target.value })} 
              />
            </div>
            <Button type="submit" variant="secondary" isLoading={savingContact}>Save Contact</Button>
          </form>
        </div>
      </Card>

      {allergyModal && (
        <Modal title="Record New Allergy" onClose={() => setAllergyModal(false)}>
          <form onSubmit={handleAddAllergy} className="space-y-4">
            <FormField 
              label="Allergy / Substance" 
              placeholder="e.g. Penicillin, Peanuts" 
              value={allergyForm.allergy} 
              onChange={(e) => setAllergyForm({ ...allergyForm, allergy: e.target.value })} 
              required 
            />
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Severity</label>
              <select 
                value={allergyForm.severity} 
                onChange={(e) => setAllergyForm({ ...allergyForm, severity: e.target.value })}
                className="w-full border border-default rounded-md px-3 py-2 bg-surface text-ink text-sm"
              >
                <option value="MILD">Mild</option>
                <option value="MODERATE">Moderate</option>
                <option value="SEVERE">Severe</option>
              </select>
            </div>
            <FormField 
              label="Notes" 
              placeholder="Reactions, notes..." 
              value={allergyForm.notes} 
              onChange={(e) => setAllergyForm({ ...allergyForm, notes: e.target.value })} 
            />
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="ghost" onClick={() => setAllergyModal(false)}>Cancel</Button>
              <Button type="submit">Add Allergy</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
