<template>
  <MainLayout>
    <h1>Login</h1>

    <form class="login-form" @submit.prevent="onSubmit">
      <div class="field">
        <label for="email">Email</label>
        <input
          id="email"
          v-model="email"
          type="email"
          required
          autocomplete="email"
        />
      </div>

      <div class="field">
        <label for="password">Contraseña</label>
        <input
          id="password"
          v-model="password"
          type="password"
          required
          autocomplete="current-password"
        />
      </div>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Ingresando...' : 'Entrar' }}
      </button>

      <p v-if="error" class="error">
        {{ error }}
      </p>

      <p v-if="authStore.user" class="success">
        Sesión iniciada como {{ authStore.user.email }}
      </p>
    </form>
  </MainLayout>
</template>

<script>
import { ref } from 'vue';
import MainLayout from '../layouts/MainLayout.vue';
import { useAuthStore } from '../store/auth.store';
import { login as loginApi } from '../services/auth.service';

export default {
  name: 'LoginView',
  components: { MainLayout },
  setup() {
    const authStore = useAuthStore();

    const email = ref('test@example.com'); // para probar rápido
    const password = ref('miclave123');    // la que ya registraste
    const loading = ref(false);
    const error = ref('');

    const onSubmit = async () => {
      error.value = '';
      loading.value = true;
      try {
        const data = await loginApi({
          email: email.value,
          password: password.value,
        });

        authStore.setAuth({
          user: data.user,
          accessToken: data.accessToken,
        });
      } catch (err) {
        console.error(err);
        error.value =
          err?.response?.data?.message || 'Error al iniciar sesión';
      } finally {
        loading.value = false;
      }
    };

    return {
      email,
      password,
      loading,
      error,
      authStore,
      onSubmit,
    };
  },
};
</script>

<style scoped>
.login-form {
  max-width: 400px;
  margin-top: 1.5rem;
  padding: 1.5rem;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

input {
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  border: 1px solid #d1d5db;
  font-size: 0.95rem;
}

button {
  padding: 0.6rem 0.9rem;
  border-radius: 0.375rem;
  border: none;
  background-color: #111827;
  color: white;
  font-weight: 600;
  cursor: pointer;
}

button:disabled {
  opacity: 0.7;
  cursor: default;
}

.error {
  color: #b91c1c;
}

.success {
  color: #15803d;
}
</style>
