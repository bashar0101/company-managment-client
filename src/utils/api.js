import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// Company
export const createCompany = (data) => API.post('/company', data);
export const joinCompany = (data) => API.post('/company/join', data);
export const searchCompanies = (query) => API.get(`/company/search?q=${query}`);
export const sendJoinRequest = (companyId) => API.post(`/company/${companyId}/request`);
export const getJoinRequests = (companyId) => API.get(`/company/${companyId}/requests`);
export const handleJoinRequest = (requestId, status) => API.put(`/company/requests/${requestId}`, { status });
export const getCompany = (id) => API.get(`/company/${id}`);
export const getCompanyByInvite = (code) => API.get(`/company/invite/${code}`);

// Departments
export const createDepartment = (data) => API.post('/department', data);
export const getDepartments = (companyId) => API.get(`/department/company/${companyId}`);
export const getDepartment = (id) => API.get(`/department/${id}`);
export const updateDepartment = (id, data) => API.put(`/department/${id}`, data);
export const deleteDepartment = (id) => API.delete(`/department/${id}`);

export default API;
