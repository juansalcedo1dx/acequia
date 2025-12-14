// src/services/orders.service.js
import api from './apiClient';

/**
 * Crear pedido desde items [{ productId, quantity }]
 */
export async function createOrder(itemsPayload, token) {
  const { data } = await api.post(
    '/orders',
    { items: itemsPayload },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return data;
}

/**
 * Obtener pedidos del usuario actual
 */
export async function fetchMyOrders(token) {
  const { data } = await api.get('/orders/my', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data; // array de orders
}
