// axios client + token interceptors + API endpoints

import axios from 'axios';

// base setup
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// token helpers
export const setToken = (t) => t && localStorage.setItem('token', t);
export const clearToken = () => localStorage.removeItem('token');

// inject token if present
api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

// handle auth errors globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const s = err?.response?.status;
    if (s === 401 || s === 403) {
      clearToken();
      if (!window.location.pathname.includes('/login'))
        window.location.assign('/login');
    }
    return Promise.reject(err);
  }
);

// --- auth ---
export const authLogin = (email, password) => api.post('/auth/login', { email, password });
export const authRegister = (payload) => api.post('/auth/register', payload);

// --- patients ---
export const listPatients = () => api.get('/patients');
export const getPatient = (id) => api.get(`/patients/${id}`);
export const createPatient = (payload) => api.post('/patients', payload);
export const updatePatient = (id, payload) => api.put(`/patients/${id}`, payload);
export const deletePatientById = (id) => api.delete(`/patients/${id}`);

// --- notes ---
export const fetchNotes = (id) => api.get(`/patients/${id}/notes`);
export const createNote = (id, note) => api.post(`/patients/${id}/notes`, { note });
export const deleteNote = (id, noteId) => api.delete(`/patients/${id}/notes/${noteId}`);

// --- providers ---
export const getProviders = () => api.get('/providers');
export const addProvider = (data) => api.post('/providers', data);
export const updateProvider = (id, data) => api.put(`/providers/${id}`, data);
export const deleteProvider = (id) => api.delete(`/providers/${id}`);

export default api;
