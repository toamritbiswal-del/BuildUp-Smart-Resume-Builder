import API from './axiosInstance';

export const registerUser = (data) => API.post('/api/auth/register', data);
export const loginUser = (data) => API.post('/api/auth/login', data);
export const verifyEmail = (token) => API.get(`/api/auth/verify-email?token=${token}`);
export const resendVerificationEmail = (email) => API.post('/api/auth/resend-verification-email', { email });
export const uploadImage = (formData) => API.post('/api/auth/upload-image', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const getProfile = () => API.get('/api/auth/profile');
