<template>
  <div>
    <Navbar />
    <main class="main">
      <slot />
    </main>
  </div>
</template>

<script>
import Navbar from '../components/layout/Navbar.vue';

export default {
  components: { Navbar },
};
</script>

<style scoped>
.main {
  padding: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}
</style>
