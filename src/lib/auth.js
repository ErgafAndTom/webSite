import api from './api';
import companyApi from './companyApi';

export async function login(username, password) {
  const res = await api.post('/auth/login', { username, password });
  if (res.data.token) {
    localStorage.setItem('token', res.data.token);
    localStorage.removeItem('company_token');
  }
  return res.data;
}

export function logout() {
  localStorage.removeItem('token');
  window.location.href = '/login';
}

export async function getUser() {
  const res = await api.get('/auth/me');
  return res.data.user;
}

export function isAuthenticated() {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('token');
}

// ── Company auth ──

export async function companyLogin(username, password) {
  const res = await api.post('/auth/company-login', { username, password });
  if (res.data.token) {
    localStorage.setItem('company_token', res.data.token);
    localStorage.removeItem('token');
  }
  return res.data;
}

export function companyLogout() {
  localStorage.removeItem('company_token');
  window.location.href = '/login';
}

export async function getCompany() {
  const res = await companyApi.get('/api/company-cabinet/me');
  return res.data;
}

export function isCompanyAuthenticated() {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('company_token');
}
