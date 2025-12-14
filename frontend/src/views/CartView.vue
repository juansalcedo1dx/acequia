<template>
  <MainLayout>
    <h1>Carrito</h1>

    <div v-if="items.length === 0" class="status">
      Tu carrito está vacío.
    </div>

    <div v-else class="cart">
      <table>
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cant.</th>
            <th>Precio</th>
            <th>Subtotal</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.productId">
            <td>{{ item.name }}</td>
            <td>{{ item.quantity }}</td>
            <td>${{ item.price.toFixed(2) }}</td>
            <td>${{ item.subtotal.toFixed(2) }}</td>
            <td>
              <button type="button" @click="remove(item.productId)">
                Quitar
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="summary">
        <p>Total items: {{ totalItems }}</p>
        <p>Total: ${{ totalAmount.toFixed(2) }}</p>
      </div>

      <div class="checkout">
        <p v-if="!isAuthenticated" class="warn">
          Debes iniciar sesión para finalizar la compra.
        </p>

        <button
          type="button"
          :disabled="!isAuthenticated || loading || items.length === 0"
          @click="onCheckout"
        >
          {{ loading ? 'Procesando...' : 'Finalizar compra' }}
        </button>

        <p v-if="successMessage" class="success">
          {{ successMessage }}
        </p>
        <p v-if="errorMessage" class="error">
          {{ errorMessage }}
        </p>
      </div>
    </div>
  </MainLayout>
</template>

<script>
import { computed, ref } from 'vue';
import MainLayout from '../layouts/MainLayout.vue';
import { useCartStore } from '../store/cart.store';
import { useAuthStore } from '../store/auth.store';
import { createOrder } from '../services/orders.service';

export default {
  name: 'CartView',
  components: { MainLayout },
  setup() {
    const cartStore = useCartStore();
    const authStore = useAuthStore();

    const items = computed(() => cartStore.items);
    const totalItems = computed(() => cartStore.totalItems);
    const totalAmount = computed(() => cartStore.totalAmount);
    const isAuthenticated = computed(() => authStore.isAuthenticated);

    const loading = ref(false);
    const successMessage = ref('');
    const errorMessage = ref('');

    const remove = (productId) => {
      cartStore.removeItem(productId);
    };

    const onCheckout = async () => {
      errorMessage.value = '';
      successMessage.value = '';

      if (!isAuthenticated.value) {
        errorMessage.value = 'Debes iniciar sesión para hacer un pedido.';
        return;
      }

      if (!authStore.accessToken) {
        errorMessage.value = 'No se encontró token de sesión.';
        return;
      }

      const payloadItems = items.value.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));

      if (payloadItems.length === 0) {
        errorMessage.value = 'El carrito está vacío.';
        return;
      }

      loading.value = true;
      try {
        const order = await createOrder(payloadItems, authStore.accessToken);
        cartStore.clear();
        successMessage.value = `Pedido #${order.id} creado correctamente.`;
      } catch (err) {
        console.error('Error en checkout:', err);
        errorMessage.value =
          err?.response?.data?.message || 'Error al procesar el pedido.';
      } finally {
        loading.value = false;
      }
    };

    return {
      items,
      totalItems,
      totalAmount,
      isAuthenticated,
      loading,
      successMessage,
      errorMessage,
      remove,
      onCheckout,
    };
  },
};
</script>

<style scoped>
.status {
  margin-top: 1.5rem;
  font-size: 0.95rem;
}

.cart {
  margin-top: 1.5rem;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95rem;
}

th,
td {
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid #e5e7eb;
  text-align: left;
}

th {
  background: #f3f4f6;
}

button {
  padding: 0.3rem 0.6rem;
  border-radius: 0.375rem;
  border: none;
  background-color: #b91c1c;
  color: white;
  cursor: pointer;
  font-size: 0.8rem;
}

button:hover {
  background-color: #dc2626;
}

.summary {
  margin-top: 1rem;
  text-align: right;
  font-weight: 600;
}

.checkout {
  margin-top: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: flex-start;
}

.checkout > button {
  background-color: #111827;
}

.checkout > button:disabled {
  opacity: 0.6;
  cursor: default;
}

.warn {
  font-size: 0.9rem;
  color: #b45309;
}

.success {
  font-size: 0.9rem;
  color: #15803d;
}

.error {
  font-size: 0.9rem;
  color: #b91c1c;
}
</style>
