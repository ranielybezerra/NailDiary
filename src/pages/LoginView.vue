<template>
  <div class="mobile-container">
  <div class="login-page">
    <header class="header">
    <router-link to="/" class="back-btn">←</router-link>
      <div class="logo">NailDiary</div>
      <div class="tagline">Área Administrativa</div>
    </header>

    <main class="login-container">
      <div class="login-card">
        <div class="login-title">Acesso Restrito</div>

        <div class="form-group">
          <label class="form-label">Usuário</label>
          <input type="text" class="form-input" placeholder="Digite seu usuário" />
        </div>

        <div class="form-group">
          <label class="form-label">Senha</label>
          <input type="password" class="form-input" placeholder="Digite sua senha" />
        </div>

        <button class="btn-login" @click="handleLogin">Entrar</button>

        <div class="admin-note">Apenas administradores autorizados</div>
      </div>
    </main>
  </div>
  </div>
</template>

<script setup>
import {useRouter} from 'vue-router'
import '@/styles/login.css'
const router = useRouter();

const handleLogin = () => {





  alert('Login clicado com sucesso!')
  router.push('/dashboard-admin')

}
</script>
