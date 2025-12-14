// src/services/apiClient.js
import axios from 'axios';

// En producción (mismo dominio/puerto que Express) usamos '/api'.
// En desarrollo puedes sobreescribir con VITE_API_URL en .env (ej: http://localhost:5000/api).
const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
  timeout: 15000,
});

export default api;
