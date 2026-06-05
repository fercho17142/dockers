import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const getProducts       = ()     => api.get('/products');
export const getProduct        = (id)   => api.get(`/products/${id}`);
export const createOrder       = (data) => api.post('/orders', data);
export const getOrder          = (ref)  => api.get(`/orders/${ref}`);
export const getWompiSignature = (data) => api.post('/wompi/signature', data);
export const syncTransaction   = (id)   => api.get(`/wompi/sync/${id}`);
