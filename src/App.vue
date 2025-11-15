<script setup>
import { useRoute } from 'vue-router'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'
import ToastContainer from '@/components/ToastContainer.vue'

import '@/styles/variables.css'
import '@/styles/base.css'
const route = useRoute();
</script>



<template>
  <!-- Se a rota atual for / ou /login → AuthLayout -->
  <AuthLayout v-if="route.name === 'Login'">
    <router-view />
  </AuthLayout>

  <!-- Caso contrário → layout padrão -->
  <DefaultLayout v-else>
    <router-view />
  </DefaultLayout>
  
  <!-- Toast Container Global -->
  <ToastContainer />
</template>


<style>
/* Estilo global mínimo de fallback */
#app {
  min-height: 100vh;
  background-color: #f9f9f9;
  display: flex;
  flex-direction: column;
}

/* Melhor aparência para dispositivos móveis */
body {
  margin: 0;
  padding: 0;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
</style>
