import API from './axiosInstance';

export const getTemplates = () => API.get('/api/templates');
