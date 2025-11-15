<template>
  <div class="mobile-container">
    <div class="login-page">
      <TopBar 
        title="NailDiary" 
        subtitle="Área Administrativa"
      />

      <main class="login-container">
        <div class="login-card">
          <div class="login-title">Acesso Restrito</div>

          <div class="form-group">
            <label class="form-label">Email</label>
            <input 
              type="email" 
              class="form-input" 
              placeholder="Digite seu email" 
              v-model="email"
              :disabled="loading"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Senha</label>
            <input 
              type="password" 
              class="form-input" 
              placeholder="Digite sua senha" 
              v-model="senha"
              :disabled="loading"
              @keyup.enter="handleLogin"
            />
          </div>

          <div v-if="error" class="error-message">{{ error }}</div>

          <button 
            class="btn-primary" 
            @click="handleLogin"
            :disabled="loading"
          >
            {{ loading ? 'Entrando...' : 'Entrar' }}
          </button>

          <div class="admin-note">Apenas administradores autorizados</div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { authService } from '@/services'
import TopBar from '@/components/TopBar.vue'
import '@/styles/login.css'

const router = useRouter()
const route = useRoute()

const email = ref('')
const senha = ref('')
const loading = ref(false)
const error = ref(null)

const handleLogin = async () => {
  // Validação básica
  if (!email.value || !senha.value) {
    error.value = 'Por favor, preencha todos os campos'
    return
  }

  loading.value = true
  error.value = null

  try {
    const response = await authService.login(email.value, senha.value)
    
    // Login bem-sucedido - token já foi salvo automaticamente
    // Redirecionar para a rota original ou dashboard
    const redirectTo = route.query.redirect || '/dashboard-admin'
    router.push(redirectTo)
  } catch (err) {
    error.value = err.message || 'Erro ao fazer login. Verifique suas credenciais.'
    console.error('Erro no login:', err)
  } finally {
    loading.value = false
  }
}
</script>
