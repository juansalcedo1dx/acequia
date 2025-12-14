// src/services/auth.service.js
import api from './apiClient';

export async function login(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data; // { user, accessToken, refreshToken }
}

export async function register(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data; // { user, accessToken, refreshToken }
}
