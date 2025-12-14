<template>
  <MainLayout>
    <h1>Productos</h1>

    <div class="debug-block">
      <p><strong>Debug:</strong></p>
      <p>loading: {{ loading }}</p>
      <p>error: {{ error || 'ninguno' }}</p>
      <p>items: {{ products.length }}</p>
    </div>

    <div v-if="loading" class="status">
      Cargando productos...
    </div>

    <div v-else-if="error" class="status error">
      {{ error }}
    </div>

    <div v-else class="grid">
  <RouterLink
    v-for="product in products"
    :key="product.id"
    class="card-link"
    :to="`/products/${product.id}`"
  >
    <article class="card">
      <img
        v-if="product.image_url"
        :src="product.image_url"
        :alt="product.name"
      />
      <div class="info">
        <h2>{{ product.name }}</h2>
        <p class="price">${{ Number(product.price).toFixed(2) }}</p>
        <p class="description">
          {{ product.description || 'Sin descripción' }}
        </p>
        <p class="stock">
          Stock: {{ product.stock }}
        </p>
      </div>
    </article>
  </RouterLink>

  <p v-if="products.length === 0" class="status">
    No hay productos disponibles.
  </p>
</div>

  </MainLayout>
</template>

<script>
import { ref, onMounted } from 'vue';
import MainLayout from '../layouts/MainLayout.vue';
import { fetchProducts } from '../services/products.service';

export default {
  name: 'ProductListView',
  components: { MainLayout },
  setup() {
    const products = ref([]);
    const loading = ref(false);
    const error = ref('');

    const loadProducts = async () => {
      loading.value = true;
      error.value = '';
      try {
        const data = await fetchProducts();
        console.log('Productos desde API:', data);
        products.value = data.items || [];
      } catch (err) {
        console.error('Error al cargar productos:', err);
        error.value = 'Error al cargar productos';
      } finally {
        loading.value = false;
      }
    };

    onMounted(() => {
      loadProducts();
    });

    return {
      products,
      loading,
      error,
    };
  },
};
</script>

<style scoped>
.debug-block {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  background: #eef2ff;
  border-radius: 0.5rem;
  font-size: 0.85rem;
}

.status {
  margin-top: 1.5rem;
  font-size: 0.95rem;
}

.status.error {
  color: #b91c1c;
}

.grid {
  margin-top: 1.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
}

.card {
  background: white;
  border-radius: 0.5rem;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
}

.card img {
  width: 100%;
  height: 150px;
  object-fit: cover;
}

.card-link {
  text-decoration: none;
  color: inherit;
}


.info {
  padding: 0.75rem 1rem 1rem;
}

.price {
  font-weight: 700;
  margin: 0.25rem 0;
}

.description {
  font-size: 0.9rem;
  color: #4b5563;
  margin: 0.25rem 0;
}

.stock {
  font-size: 0.85rem;
  color: #6b7280;
}
</style>
