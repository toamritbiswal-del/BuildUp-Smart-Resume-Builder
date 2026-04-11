import API from './axiosInstance';

export const sendResumeByEmail = (formData) => API.post('/api/email/send-resume-by-email', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
