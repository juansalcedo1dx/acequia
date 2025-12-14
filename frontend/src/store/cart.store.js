// src/store/cart.store.js
import { defineStore } from 'pinia';

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [], // { productId, name, price, quantity, subtotal }
  }),
  getters: {
    totalItems(state) {
      return state.items.reduce((sum, item) => sum + item.quantity, 0);
    },
    totalAmount(state) {
      return state.items.reduce((sum, item) => sum + item.subtotal, 0);
    },
  },
  actions: {
    addItem(product, quantity = 1) {
      const qty = Number(quantity) || 1;
      const priceNumber = Number(product.price) || 0;

      const existing = this.items.find((it) => it.productId === product.id);
      if (existing) {
        existing.quantity += qty;
        existing.subtotal = existing.quantity * priceNumber;
      } else {
        this.items.push({
          productId: product.id,
          name: product.name,
          price: priceNumber,
          quantity: qty,
          subtotal: qty * priceNumber,
        });
      }
    },
    removeItem(productId) {
      this.items = this.items.filter((it) => it.productId !== productId);
    },
    clear() {
      this.items = [];
    },
  },
});
