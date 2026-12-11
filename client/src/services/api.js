import axios from 'axios';

const apiUrl = import.meta.env.VITE_API_URL || '';
const baseURL = apiUrl.endsWith('/api') ? apiUrl : `${apiUrl}/api`;

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor — attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/signup');

    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Resume APIs
export const uploadResume = (file) => {
  const formData = new FormData();
  formData.append('resume', file);
  return api.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const analyzeResume = (text, fileName, targetRole = '', jobDescription = '') => {
  return api.post('/resume/analyze', { text, fileName, targetRole, jobDescription });
};

export const rewriteBullet = (bullet, targetRole = '') => {
  return api.post('/resume/rewrite-bullet', { bullet, targetRole });
};

// Interview APIs
export const generateQuestions = (jobRole, resumeId = null) => {
  return api.post('/interview/generate-questions', { jobRole, resumeId });
};

export const evaluateAnswer = (data) => {
  return api.post('/interview/evaluate-answer', data);
};

export const transcribeAudio = (audioBlob) => {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'answer.webm');
  return api.post('/interview/transcribe', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

// History APIs
export const getHistorySummary = () => api.get('/history/summary');
export const getResumeHistory = () => api.get('/history/resumes');
export const getResumeById = (id) => api.get(`/history/resumes/${id}`);
export const getInterviewHistory = () => api.get('/history/interviews');
export const getInterviewById = (id) => api.get(`/history/interviews/${id}`);
export const deleteResumeHistory = (id) => api.delete(`/history/resumes/${id}`);
export const deleteInterviewHistory = (id) => api.delete(`/history/interviews/${id}`);

export default api;
