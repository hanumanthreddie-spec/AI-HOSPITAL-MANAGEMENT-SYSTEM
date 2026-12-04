import client from './client';

export const getConsultations = async (params) => {
  const { data } = await client.get('/consultations', { params });
  return data;
};

export const getConsultation = async (id) => {
  const { data } = await client.get(`/consultations/${id}`);
  return data;
};

export const createConsultation = async (consultationData) => {
  const { data } = await client.post('/consultations', consultationData);
  return data;
};

export const updateConsultation = async (id, consultationData) => {
  const { data } = await client.put(`/consultations/${id}`, consultationData);
  return data;
};
