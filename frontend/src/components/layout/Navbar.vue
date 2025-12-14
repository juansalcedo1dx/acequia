<template>
  <nav class="navbar">
    <div class="left">
      <RouterLink to="/" class="logo">E-Commerce</RouterLink>

      <div class="links">
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/products">Productos</RouterLink>
        <RouterLink to="/cart">Carrito</RouterLink>

        <RouterLink
          v-if="isAuthenticated"
          to="/my-orders"
        >
          Mis pedidos
        </RouterLink>
      </div>
    </div>

    <div class="right">
      <span v-if="isAuthenticated" class="user-label">
        Hola, {{ authStore.user.email }}
      </span>

      <RouterLink
        v-if="!isAuthenticated"
        to="/login"
        class="login-btn"
      >
        Login
      </RouterLink>

      <button
        v-else
        type="button"
        class="logout-btn"
        @click="onLogout"
      >
        Logout
      </button>
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '../../store/auth.store';

const authStore = useAuthStore();
const isAuthenticated = computed(() => authStore.isAuthenticated);

function onLogout() {
  authStore.logout();
}
</script>

<style scoped>
/* Contenedor principal */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 1.5rem;
  background: #111827; /* gris oscuro elegante */
  color: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.15);
}

/* Columna izquierda */
.left {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

/* Logo */
.logo {
  font-weight: 700;
  font-size: 1.3rem;
  color: white;
  text-decoration: none;
}

/* Links */
.links {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.links a {
  color: #d1d5db;
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  padding: 0.3rem 0.4rem;
  border-radius: 4px;
}

.links a.router-link-active {
  color: white;
  background: rgba(255, 255, 255, 0.15);
}

.links a:hover {
  color: white;
}

/* Columna derecha */
.right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

/* Usuario logueado */
.user-label {
  font-size: 0.9rem;
  color: #e5e7eb;
}

/* Botón Login */
.login-btn {
  padding: 0.4rem 0.9rem;
  background: #2563eb;
  color: white;
  text-decoration: none;
  border-radius: 4px;
  font-weight: 600;
  font-size: 0.9rem;
  transition: background 0.2s;
}

.login-btn:hover {
  background: #1d4ed8;
}

/* Botón Logout */
.logout-btn {
  padding: 0.4rem 0.9rem;
  background: #b91c1c;
  border: none;
  color: white;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.2s;
}

.logout-btn:hover {
  background: #991b1b;
}
</style>
