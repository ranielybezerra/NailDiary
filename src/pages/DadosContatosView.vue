<script setup>
import '@/styles/dadosContato.css'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()

const nome = ref('')
const email = ref('')
const telefone = ref('')

const handleNext = () => {
router.push('/confirmacao-agendamento')
}
</script>

<template>
    <div class="mobile-container">
  <div class="dados-page">
    <header class="header">
      <router-link to="/agendamento-data-horario" class="back-btn">←</router-link>
      <div class="logo">NailDiary</div>
      <div class="progress-bar">
        <div class="progress"></div>
      </div>
    </header>

    <div class="step-title">Preencha seus dados</div>

    <form class="form-container" @submit.prevent="handleNext">
      <div class="form-group">
        <label class="form-label">Nome completo</label>
        <input
          type="text"
          class="form-input"
          placeholder="Seu nome completo"
          v-model="nome"
        />
      </div>

      <div class="form-group">
        <label class="form-label">E-mail</label>
        <input
          type="email"
          class="form-input"
          placeholder="seu@email.com"
          v-model="email"
        />
      </div>

      <div class="form-group">
        <label class="form-label">Telefone</label>
        <input
          type="tel"
          class="form-input"
          placeholder="(11) 99999-9999"
          v-model="telefone"
        />
      </div>

      <button type="submit" class="btn-continue" @click="handleNext">Próximo →</button>
    </form>
  </div>
</div>
</template>
