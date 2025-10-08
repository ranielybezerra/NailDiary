<script setup>
import Footer from '@/components/Footer.vue'
</script>


<template>
  <div class="layout-auth">
    <main class="auth-content">
      <slot /> <!-- conteúdo da tela de login -->
    </main>
    <Footer/>

  </div>
</template>

<style scoped>
.layout-auth {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: #f9f9f9;
}
.auth-content {
  width: 100%;
  max-width: 420px;
}
</style>
