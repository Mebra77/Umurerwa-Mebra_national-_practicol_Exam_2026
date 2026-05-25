import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
  withCredentials: true,
});

const apiService = {
  login: async (credentials) => {
    const response = await api.post('/login', credentials);
    return response.data;
  },
  logout: async () => {
    const response = await api.post('/logout');
    return response.data;
  },
  getEmployees: async () => {
    const response = await api.get('/api/employees');
    return response.data;
  },
  createEmployee: async (employee) => {
    const response = await api.post('/api/employees', employee);
    return response.data;
  },
  getDepartments: async () => {
    const response = await api.get('/api/departments');
    return response.data;
  },
  createDepartment: async (department) => {
    const response = await api.post('/api/departments', department);
    return response.data;
  },
  getPositions: async () => {
    const response = await api.get('/api/positions');
    return response.data;
  },
  createPosition: async (position) => {
    const response = await api.post('/api/positions', position);
    return response.data;
  },
  getEmployeeStatusReport: async () => {
    const response = await api.get('/api/reports/employee-status');
    return response.data;
  },
};

export default apiService;
