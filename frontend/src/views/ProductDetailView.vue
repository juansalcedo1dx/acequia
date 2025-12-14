<template>
    <MainLayout>
      <div v-if="loading" class="status">
        Cargando producto...
      </div>
  
      <div v-else-if="error" class="status error">
        {{ error }}
      </div>
  
      <div v-else-if="!product" class="status">
        Producto no encontrado.
      </div>
  
      <div v-else class="detail">
        <div class="image-wrapper">
          <img
            v-if="product.image_url"
            :src="product.image_url"
            :alt="product.name"
          />
          <div v-else class="placeholder">
            Sin imagen
          </div>
        </div>
  
        <div class="info">
          <h1>{{ product.name }}</h1>
          <p class="price">
            ${{ Number(product.price).toFixed(2) }}
          </p>
          <p class="stock">
            Stock disponible: {{ product.stock }}
          </p>
  
          <p class="description">
            {{ product.description || 'Sin descripción' }}
          </p>
  
          <div class="actions">
            <label>
              Cantidad:
              <input
                type="number"
                min="1"
                :max="product.stock"
                v-model.number="quantity"
              />
            </label>
  
            <button
              type="button"
              :disabled="product.stock === 0 || quantity < 1"
              @click="onAddToCart"
            >
              Agregar al carrito
            </button>
          </div>
  
          <p v-if="addedMessage" class="added-msg">
            {{ addedMessage }}
          </p>
        </div>
      </div>
    </MainLayout>
  </template>
  
  <script>
  import { ref, onMounted } from 'vue';
  import { useRoute } from 'vue-router';
  import MainLayout from '../layouts/MainLayout.vue';
  import { fetchProductById } from '../services/products.service';
  import { useCartStore } from '../store/cart.store';
  
  export default {
    name: 'ProductDetailView',
    components: { MainLayout },
    setup() {
      const route = useRoute();
      const cartStore = useCartStore();
  
      const product = ref(null);
      const loading = ref(false);
      const error = ref('');
      const quantity = ref(1);
      const addedMessage = ref('');
  
      const loadProduct = async () => {
        loading.value = true;
        error.value = '';
        addedMessage.value = '';
        try {
          const id = route.params.id;
          const data = await fetchProductById(id);
          product.value = data;
        } catch (err) {
          console.error('Error al cargar producto:', err);
          error.value = 'Error al cargar el producto';
        } finally {
          loading.value = false;
        }
      };
  
      const onAddToCart = () => {
        if (!product.value || quantity.value < 1) return;
        cartStore.addItem(product.value, quantity.value);
        addedMessage.value = `Se agregó ${quantity.value} unidad(es) al carrito.`;
      };
  
      onMounted(() => {
        loadProduct();
      });
  
      return {
        product,
        loading,
        error,
        quantity,
        addedMessage,
        onAddToCart,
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
  
  .detail {
    margin-top: 1.5rem;
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.8fr);
    gap: 2rem;
  }
  
  .image-wrapper {
    background: white;
    border-radius: 0.5rem;
    overflow: hidden;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 260px;
  }
  
  .image-wrapper img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .placeholder {
    padding: 2rem;
    color: #6b7280;
    font-size: 0.95rem;
  }
  
  .info h1 {
    margin: 0;
    font-size: 1.6rem;
  }
  
  .price {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0.5rem 0;
  }
  
  .stock {
    font-size: 0.95rem;
    color: #4b5563;
  }
  
  .description {
    margin-top: 1rem;
    font-size: 0.95rem;
    color: #374151;
  }
  
  .actions {
    margin-top: 1.5rem;
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  
  .actions input[type='number'] {
    width: 80px;
    padding: 0.3rem 0.4rem;
    border-radius: 0.375rem;
    border: 1px solid #d1d5db;
  }
  
  .actions button {
    padding: 0.6rem 1rem;
    border-radius: 0.375rem;
    border: none;
    background-color: #111827;
    color: white;
    font-weight: 600;
    cursor: pointer;
  }
  
  .actions button:disabled {
    opacity: 0.7;
    cursor: default;
  }
  
  .added-msg {
    margin-top: 0.75rem;
    font-size: 0.9rem;
    color: #15803d;
  }
  </style>
  