import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { Accept: 'application/json' },
  timeout: 20000,
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: unknown) => { const method = error && typeof error === 'object' && 'config' in error ? String((error as { config?: { method?: string } }).config?.method || 'get') : 'get'; if (method !== 'get') useUIStore.getState().addToast({ tone: 'error', message: 'That action could not be completed. Please try again.' }); return Promise.reject(error); },
);
