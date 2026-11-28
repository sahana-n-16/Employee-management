import api from '../../services/api';

const API_BASE_URL = '/projects';

const normalizeProject = (item) => {
  const project = item?.project ?? item ?? {};

  return {
    ...project,
    employeeId: item?.employee?.id ?? project.employee?.id ?? item?.employeeId ?? project.employeeId,
    employeeName: item?.employee?.fullName ?? project.employee?.fullName ?? item?.employeeName ?? project.employeeName
  };
};

export const getAllProjects = async () => {
  const response = await api.get(API_BASE_URL);
  const rows = Array.isArray(response.data) ? response.data : [];

  return rows.map(normalizeProject);
};

export const getEmployeeProjects = async (employeeId) => {
  const response = await api.get(`${API_BASE_URL}/employee/${employeeId}`);
  const rows = Array.isArray(response.data) ? response.data : [];

  return rows.map(normalizeProject);
};

export const addProject = async (employeeId, projectData) => {
  const payload = {
    ...projectData,
    employeeId: Number(employeeId)
  };
  const response = await api.post(`${API_BASE_URL}/employee/${employeeId}`, payload);
  return response.data;
};

export const updateProject = async (projectId, projectData) => {
  const response = await api.put(`${API_BASE_URL}/${projectId}`, projectData);
  return response.data;
};

export const deleteProject = async (projectId) => {
  const response = await api.delete(`${API_BASE_URL}/${projectId}`);
  return response.data;
};
