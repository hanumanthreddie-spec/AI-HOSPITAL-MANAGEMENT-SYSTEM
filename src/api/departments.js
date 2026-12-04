import client from './client';

export const getDepartments = async (page = 1, size = 10) => {
  const { data } = await client.get('/departments', { params: { page, size } });
  return data;
};

export const getDepartment = async (id) => {
  const { data } = await client.get(`/departments/${id}`);
  return data;
};

export const createDepartment = async (departmentData) => {
  const { data } = await client.post('/departments', departmentData);
  return data;
};

export const updateDepartment = async (id, departmentData) => {
  const { data } = await client.put(`/departments/${id}`, departmentData);
  return data;
};

export const deleteDepartment = async (id) => {
  const { data } = await client.delete(`/departments/${id}`);
  return data;
};
