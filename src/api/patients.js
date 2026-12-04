import client from './client';

export const getPatients = async (page = 1, size = 10) => {
  const { data } = await client.get('/patients', { params: { page, size } });
  return data;
};

export const getPatient = async (id) => {
  const { data } = await client.get(`/patients/${id}`);
  return data;
};

export const createPatient = async (patientData) => {
  const { data } = await client.post('/patients', patientData);
  return data;
};
