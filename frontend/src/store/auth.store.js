// src/store/auth.store.js
import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    accessToken: null,
  }),
  getters: {
    isAuthenticated(state) {
      return !!state.user;
    },
  },
  actions: {
    setAuth({ user, accessToken }) {
      this.user = user;
      this.accessToken = accessToken;
    },
    logout() {
      this.user = null;
      this.accessToken = null;
    },
  },
});
