<script setup>
import '@/styles/selecaoServico.css'
import '@/styles/button.css'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()

const selectedService = ref('Manicure Completa')

const services = [
  { icon: '💅', name: 'Manicure Completa', duration: '45 min', price: 'R$ 35,00' },
  { icon: '🦶', name: 'Pedicure Completa', duration: '60 min', price: 'R$ 40,00' },
  { icon: '✨', name: 'Alongamento de Gel', duration: '120 min', price: 'R$ 120,00' },
  { icon: '🎓', name: 'Curso de Alongamento', duration: '4 semanas', price: 'R$ 450,00' }
]

const selectService = (name) => {
  selectedService.value = name
}
const handleNext = () => {
  router.push('/agendamento-data-horario')
}
</script>

<template>
    <div class="mobile-container">
  <div class="servico-page">
    <header class="header">
    <router-link to="/" class="back-btn">←</router-link>
      
      <div class="logo">NailDiary</div>
      <div class="progress-bar">
        <div class="progress"></div>
      </div>
    </header>

    <div class="step-title">Selecione o serviço desejado</div>

    <div class="services-list">
      <div
        v-for="(s, i) in services"
        :key="i"
        class="service-item"
        :class="{ selected: selectedService === s.name }"
        @click="selectService(s.name)"
      >
        <div class="service-icon">{{ s.icon }}</div>
        <div class="service-content">
          <div class="service-name">{{ s.name }}</div>
          <div class="service-details">
            <span>{{ s.duration }}</span>
            <span class="service-price">{{ s.price }}</span>
          </div>
        </div>
      </div>
    </div>

    <button class="btn-primary" @click="handleNext">Próximo →</button>
  </div>
  </div>
</template>
