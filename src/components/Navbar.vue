<script setup>
import '@/styles/navbar.css'
</script>

<template>
  <nav class="navbar">
    <router-link to="/" class="nav-item">🏠 Início</router-link>
    <router-link to="/agendamento-servico" class="nav-item">💅 Serviços</router-link>
    <router-link to="/dicas-cuidados" class="nav-item">📚 Dicas</router-link>
    <router-link to="/login" class="nav-item">🔐 Admin</router-link>
  </nav>
</template>
