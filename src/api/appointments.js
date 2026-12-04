import client from './client';

export const getAppointments = async (params) => {
  const { data } = await client.get('/appointments', { params });
  return data;
};

export const getAppointment = async (id) => {
  const { data } = await client.get(`/appointments/${id}`);
  return data;
};

export const createAppointment = async (appointmentData) => {
  const { data } = await client.post('/appointments', appointmentData);
  return data;
};

export const getAvailableSlots = async (doctorId, date) => {
  const { data } = await client.get('/appointments/available-slots', { params: { doctor_id: doctorId, date } });
  return data;
};

export const cancelAppointment = async (id) => {
  const { data } = await client.post(`/appointments/${id}/cancel`);
  return data;
};
