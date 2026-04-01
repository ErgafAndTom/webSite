import axios from 'axios';

const companyApi = axios.create({ baseURL: '' });

companyApi.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('company_token');
    if (token) config.headers['Authorization'] = token;
  }
  return config;
});

companyApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('company_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default companyApi;
