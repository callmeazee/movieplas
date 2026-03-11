import axios from 'axios';

const normalizeBackendUrl = (value) => {
  if (!value) return 'http://localhost:5000/api';
  const withProtocol = value.startsWith('http') ? value : `https://${value}`;
  return withProtocol.endsWith('/api') ? withProtocol : `${withProtocol.replace(/\/$/, '')}/api`;
};

const baseURL = normalizeBackendUrl(import.meta.env.VITE_BACKEND_URL);

export const backendApi = axios.create({
  baseURL,
  timeout: 15000
});

export const authHeader = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`
  }
});
