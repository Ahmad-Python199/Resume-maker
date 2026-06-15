import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('resume_ai_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 — redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('resume_ai_token');
      localStorage.removeItem('resume_ai_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────
export const authApi = {
  signup: (data) => api.post('/auth/signup', data),
  login:  (data) => api.post('/auth/login',  data),
  getMe:  ()     => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// ── Resumes ───────────────────────────────────────────────────────────────
export const resumeApi = {
  upload: (file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/resumes/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  list:   ()   => api.get('/resumes/'),
  get:    (id) => api.get(`/resumes/${id}`),
  delete: (id) => api.delete(`/resumes/${id}`),
};

// ── AI Features ───────────────────────────────────────────────────────────
export const aiApi = {
  analyze:    (resumeId)       => api.post(`/ai/analyze/${resumeId}`),
  getAnalysis:(resumeId)       => api.get(`/ai/analyze/${resumeId}`),
  matchJob:   (data)           => api.post('/ai/match-job', data),
  optimize:   (resumeId)       => api.post(`/ai/optimize/${resumeId}`),
  stats:      ()               => api.get('/ai/stats'),

  // Builder
  saveBuilder: (data)  => api.post('/ai/builder/save', data),
  listBuilder: ()      => api.get('/ai/builder/list'),
  getBuilder:  (id)    => api.get(`/ai/builder/${id}`),
  deleteBuilder:(id)   => api.delete(`/ai/builder/${id}`),
};

export default api;
