import API from './axiosInstance';

export const createOrder = (plan) => API.post('/api/payment/create-order', { plan });
export const verifyPayment = (data) => API.post('/api/payment/verify-payment', data);
export const getPaymentHistory = () => API.get('/api/payment/payment-history');
export const getOrderDetails = (orderId) => API.get(`/api/payment/order/${orderId}`);
