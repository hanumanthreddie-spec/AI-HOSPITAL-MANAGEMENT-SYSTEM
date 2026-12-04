import client from './client';

export const getDoctors = async (page = 1, size = 10, departmentId = null) => {
  const { data } = await client.get('/doctors', { params: { page, size, department_id: departmentId } });
  return data;
};

export const getDoctor = async (id) => {
  const { data } = await client.get(`/doctors/${id}`);
  return data;
};

export const createDoctor = async (doctorData) => {
  const { data } = await client.post('/doctors', doctorData);
  return data;
};

export const updateDoctorAvailability = async (id, availabilityData) => {
  const { data } = await client.put(`/doctors/${id}/availability`, availabilityData);
  return data;
};
