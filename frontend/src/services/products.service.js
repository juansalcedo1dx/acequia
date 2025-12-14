// src/services/products.service.js
import api from './apiClient';

export async function fetchProducts(params = {}) {
  const { data } = await api.get('/products', { params });
  return data; // { items, pagination }
}

export async function fetchProductById(id) {
  const { data } = await api.get(`/products/${id}`);
  return data; // product
}
