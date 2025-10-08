<script setup>
import '@/styles/catalogo.css'
import {useRouter} from 'vue-router'
const router = useRouter()

// Lista mockada de serviços e cursos
const services = [
  { name: 'Manicure Completa', duration: '45min', price: 'R$ 35,00' },
  { name: 'Pedicure Completa', duration: '60min', price: 'R$ 40,00' },
  { name: 'Alongamento de Gel', duration: '120min', price: 'R$ 120,00' },
  { name: 'Curso de Alongamento', duration: '4 semanas', price: 'R$ 450,00' }
]

const handleAgendar = (service) => {
alert(`✅ Agendamento para o serviço: ${service}`)
  router.push('/agendamento-servico')
}
</script>

<template>
<div class= "mobile-container">
  <div class="catalogo-page">
    <header class="header">
      <div class="logo">NailDiary</div>
      <div class="search-bar">
        <input type="text" placeholder="Buscar serviços..." />
      </div>
    </header>

    <main class="services-container">
      <div
        class="service-card"
        v-for="(service, i) in services"
        :key="i"
      >
        <div class="service-image">{{ service.name }}</div>
        <div class="service-info">
          <div class="service-name">{{ service.name }}</div>
          <div class="service-details">
            <span>Duração: {{ service.duration }}</span>
            <span class="service-price">{{ service.price }}</span>
          </div>
          <button class="btn-agendar" @click="handleAgendar(service.name)">Agendar</button>
        </div>
      </div>
    </main>
  </div>
  </div>
</template>
