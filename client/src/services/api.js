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

export const generateCoverLetter = (data) => {
  return api.post('/resume/cover-letter', data);
};

export const createShareLink = (id) => {
  return api.post(`/resume/${id}/share`);
};

export const getSharedCritique = (token) => {
  return api.get(`/resume/shared/${token}`);
};

// Interview APIs
export const generateQuestions = (jobRole, resumeId = null) => {
  return api.post('/interview/generate-questions', { jobRole, resumeId });
};

export const evaluateAnswer = (data) => {
  return api.post('/interview/evaluate-answer', data);
};

export const requestFollowUp = (data) => {
  return api.post('/interview/follow-up', data);
};

// SSE Streaming helper using fetch + ReadableStream
const streamPost = async (path, payload, onChunk) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream'
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${baseURL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errBody = await response.json();
      message = errBody?.error || errBody?.message || message;
    } catch {
      // Ignore non-JSON error body
    }
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  if (!response.body) {
    throw new Error('Streaming response body is unavailable.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finalResult = null;

  const processBlock = (block) => {
    const lines = block.split(/\r?\n/);
    let eventName = 'message';
    const dataLines = [];

    for (const line of lines) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart());
      }
    }

    if (!dataLines.length) return;
    const rawData = dataLines.join('\n').trim();
    if (!rawData || rawData === '[DONE]') return;

    let parsed;
    try {
      parsed = JSON.parse(rawData);
    } catch {
      parsed = { token: rawData };
    }

    if (eventName === 'error' || parsed?.error) {
      throw new Error(parsed?.error || 'Streaming failed.');
    }

    const chunkPayload =
      parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? { event: eventName, ...parsed }
        : { event: eventName, data: parsed };

    onChunk?.(chunkPayload);

    if (eventName === 'done' || parsed?.done || parsed?.result) {
      finalResult = parsed?.result ?? parsed?.data ?? parsed;
    } else if (parsed && typeof parsed === 'object' && !parsed.token && !parsed.status) {
      finalResult = parsed;
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split(/\r?\n\r?\n/);
    buffer = parts.pop() || '';

    for (const part of parts) {
      if (part.trim()) processBlock(part);
    }
  }

  buffer += decoder.decode();
  if (buffer.trim()) {
    processBlock(buffer);
  }

  return finalResult;
};

export const analyzeResumeStream = (payload, onChunk) => {
  return streamPost('/resume/analyze-stream', payload, onChunk);
};

export const evaluateAnswerStream = (payload, onChunk) => {
  return streamPost('/interview/evaluate-stream', payload, onChunk);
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
