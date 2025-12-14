<template>
    <MainLayout>
      <h1>Mis pedidos</h1>
  
      <div v-if="!isAuthenticated" class="status">
        Debes iniciar sesión para ver tus pedidos.
      </div>
  
      <div v-else>
        <div v-if="loading" class="status">
          Cargando pedidos...
        </div>
  
        <div v-else-if="error" class="status error">
          {{ error }}
        </div>
  
        <div v-else-if="orders.length === 0" class="status">
          No tienes pedidos aún.
        </div>
  
        <div v-else class="orders">
          <article
            v-for="order in orders"
            :key="order.id"
            class="order-card"
          >
            <header>
              <h2>Pedido #{{ order.id }}</h2>
              <span class="status-pill">{{ order.status }}</span>
            </header>
  
            <p class="meta">
              Total: ${{ Number(order.total_amount).toFixed(2) }}  
              · Creado: {{ formatDate(order.created_at) }}
            </p>
  
            <table>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cant.</th>
                  <th>Precio</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in order.items" :key="item.id">
                  <td>#{{ item.product_id }}</td>
                  <td>{{ item.quantity }}</td>
                  <td>${{ Number(item.unit_price).toFixed(2) }}</td>
                  <td>${{ Number(item.subtotal).toFixed(2) }}</td>
                </tr>
              </tbody>
            </table>
          </article>
        </div>
      </div>
    </MainLayout>
  </template>
  
  <script>
  import { computed, ref, onMounted } from 'vue';
  import MainLayout from '../layouts/MainLayout.vue';
  import { useAuthStore } from '../store/auth.store';
  import { fetchMyOrders } from '../services/orders.service';
  
  export default {
    name: 'MyOrdersView',
    components: { MainLayout },
    setup() {
      const authStore = useAuthStore();
      const isAuthenticated = computed(() => authStore.isAuthenticated);
      const orders = ref([]);
      const loading = ref(false);
      const error = ref('');
  
      const loadOrders = async () => {
        if (!isAuthenticated.value || !authStore.accessToken) return;
  
        loading.value = true;
        error.value = '';
        try {
          const data = await fetchMyOrders(authStore.accessToken);
          orders.value = data;
        } catch (err) {
          console.error('Error al cargar pedidos:', err);
          error.value = 'Error al cargar tus pedidos.';
        } finally {
          loading.value = false;
        }
      };
  
      const formatDate = (iso) => {
        if (!iso) return '';
        const d = new Date(iso);
        return d.toLocaleString();
      };
  
      onMounted(() => {
        loadOrders();
      });
  
      return {
        isAuthenticated,
        orders,
        loading,
        error,
        formatDate,
      };
    },
  };
  </script>
  
  <style scoped>
  .status {
    margin-top: 1.5rem;
    font-size: 0.95rem;
  }
  
  .status.error {
    color: #b91c1c;
  }
  
  .orders {
    margin-top: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  
  .order-card {
    background: white;
    border-radius: 0.5rem;
    padding: 1rem 1.25rem;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
  }
  
  .order-card header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .status-pill {
    padding: 0.25rem 0.75rem;
    border-radius: 999px;
    background-color: #e5e7eb;
    font-size: 0.8rem;
    text-transform: uppercase;
  }
  
  .meta {
    font-size: 0.9rem;
    color: #4b5563;
    margin: 0.5rem 0 0.75rem;
  }
  
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9rem;
  }
  
  th,
  td {
    padding: 0.4rem 0.5rem;
    border-bottom: 1px solid #e5e7eb;
    text-align: left;
  }
  
  th {
    background: #f9fafb;
  }
  </style>
  