/**
 * API client — all backend calls go through here.
 * Base URL from VITE_API_URL (Railway backend).
 */
import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const api = axios.create({
  baseURL: BASE,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor for clean error messages
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.error || err.message || 'Something went wrong';
    return Promise.reject(new Error(msg));
  }
);

// ── API endpoints ──
export const API = {
  health: () => api.get('/health').then((r) => r.data),
  config: () => api.get('/api/config').then((r) => r.data),
  costs: () => api.get('/api/costs').then((r) => r.data),
  jobs: () => api.get('/api/jobs').then((r) => r.data),
  jobStatus: (queue, id) => api.get(`/api/job/${queue}/${id}`).then((r) => r.data),

  runPipeline: (payload) => api.post('/api/run-pipeline', payload).then((r) => r.data),
  runAgent: (agent, payload) => api.post(`/api/run-agent/${agent}`, payload).then((r) => r.data),
};
