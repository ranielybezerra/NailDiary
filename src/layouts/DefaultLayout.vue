<script setup>
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
</script>

<template>
  <div class="layout">
    <main class="content">
      <slot /> <!-- conteúdo das páginas -->
    </main>
    <Navbar />
    <Footer />
  </div>
</template>

<style>
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
.content {
  flex: 1;
  padding-bottom: 60px; /* espaço para navbar fixa */
}
</style>
