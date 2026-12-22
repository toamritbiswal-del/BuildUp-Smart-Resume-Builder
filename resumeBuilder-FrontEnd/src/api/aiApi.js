import API from './axiosInstance';

export const parsePdfResume = (formData) => API.post('/api/ai/parse-pdf', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});

export const analyzeResume = (data) => API.post('/api/ai/analyze', data);

export const rewriteTextWithAI = (data) => API.post('/api/ai/rewrite', data);
