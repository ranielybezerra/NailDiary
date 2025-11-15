<script setup>
import { Home, Search, BookOpen, Lock } from 'lucide-vue-next'
import '@/styles/navbar.css'
</script>

<template>
  <nav class="navbar">
    <router-link to="/" class="nav-item">
      <Home :size="24" />
      <span>Início</span>
    </router-link>
    <router-link to="/verificar-agendamento" class="nav-item">
      <Search :size="24" />
      <span>Verificar</span>
    </router-link>
    <router-link to="/dicas-cuidados" class="nav-item">
      <BookOpen :size="24" />
      <span>Dicas</span>
    </router-link>
    <router-link to="/login" class="nav-item">
      <Lock :size="24" />
      <span>Admin</span>
    </router-link>
  </nav>
</template>
