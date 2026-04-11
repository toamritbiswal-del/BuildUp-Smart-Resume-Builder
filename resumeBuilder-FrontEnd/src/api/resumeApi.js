import API from './axiosInstance';

export const createResume = (data) => API.post('/api/resumes', data);
export const getUserResumes = () => API.get('/api/resumes');
export const getResumeById = (id) => API.get(`/api/resumes/${id}`);
export const updateResume = (id, data) => API.put(`/api/resumes/${id}`, data);
export const uploadResumeImages = (id, formData) => API.put(`/api/resumes/${id}/upload-image`, formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const deleteResume = (id) => API.delete(`/api/resumes/${id}`);
