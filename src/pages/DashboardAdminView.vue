<script setup>
import '@/styles/dashboardAdmin.css'
import { ref } from 'vue'

// Estado simples para alternar entre abas
const activeTab = ref('services')
const changeTab = (tab) => {
  activeTab.value = tab
}

// Dados estáticos simulados (mock)
const services = [
  { name: 'Manicure Completa', details: '45min • R$ 35,00' },
  { name: 'Pedicure Completa', details: '60min • R$ 40,00' },
  { name: 'Alongamento de Gel', details: '120min • R$ 120,00' },
  { name: 'Curso de Alongamento', details: '4 semanas • R$ 450,00' }
]

const schedules = [
  {
    name: 'Maria Silva • Manicure Completa',
    details: '14/06/2023 • 12:00 • 45min',
    status: 'Confirmado',
    statusClass: 'status-confirmed'
  },
  {
    name: 'Joana Santos • Alongamento de Gel',
    details: '15/06/2023 • 14:00 • 120min',
    status: 'Pendente',
    statusClass: 'status-pending'
  },
  {
    name: 'Carla Mendes • Pedicure Completa',
    details: '16/06/2023 • 10:00 • 60min',
    status: 'Confirmado',
    statusClass: 'status-confirmed'
  }
]

const tips = [
  { title: 'Hidratação de Cutículas', date: '10/06/2023' },
  { title: 'Cuidados com Alongamento', date: '05/06/2023' },
  { title: 'Como fazer o esmalte durar mais', date: '01/06/2023' }
]
</script>

<template>
    <div class="mobile-container">
  <div class="dashboard-page">
    <header class="header">
      <router-link to="/" class="back-btn">←</router-link>
      <div class="logo">NailDiary Admin</div>
      <div class="admin-name">Olá, Administrador</div>
    </header>

    <nav class="tabs">
      <div
        class="tab"
        :class="{ active: activeTab === 'services' }"
        @click="changeTab('services')"
      >
        Serviços
      </div>
      <div
        class="tab"
        :class="{ active: activeTab === 'schedules' }"
        @click="changeTab('schedules')"
      >
        Agendamentos
      </div>
      <div
        class="tab"
        :class="{ active: activeTab === 'tips' }"
        @click="changeTab('tips')"
      >
        Dicas
      </div>
    </nav>

    <!-- Serviços -->
    <section v-if="activeTab === 'services'" class="tab-content">
      <h2 class="section-title">Gerenciar Serviços e Cursos</h2>
      <button class="add-btn">Novo Serviço</button>

      <div class="list-item" v-for="(service, i) in services" :key="i">
        <div class="item-info">
          <div class="item-name">{{ service.name }}</div>
          <div class="item-details">{{ service.details }}</div>
        </div>
        <div class="item-actions">
          <button class="btn-action btn-edit">Editar</button>
          <button class="btn-action btn-delete">Inativar</button>
        </div>
      </div>
    </section>

    <!-- Agendamentos -->
    <section v-if="activeTab === 'schedules'" class="tab-content">
      <h2 class="section-title">Agendamentos</h2>
      <div class="list-item" v-for="(s, i) in schedules" :key="i">
        <div class="item-info">
          <div class="item-name">{{ s.name }}</div>
          <div class="item-details">{{ s.details }}</div>
        </div>
        <div class="item-actions">
          <span :class="['status-badge', s.statusClass]">{{ s.status }}</span>
          <button class="btn-action btn-edit">Editar</button>
        </div>
      </div>
    </section>

    <!-- Dicas -->
    <section v-if="activeTab === 'tips'" class="tab-content">
      <h2 class="section-title">Gerenciar Dicas</h2>
      <button class="add-btn">Nova Dica</button>

      <div class="list-item" v-for="(t, i) in tips" :key="i">
        <div class="item-info">
          <div class="item-name">{{ t.title }}</div>
          <div class="item-details">Publicado em: {{ t.date }}</div>
        </div>
        <div class="item-actions">
          <button class="btn-action btn-edit">Editar</button>
          <button class="btn-action btn-delete">Excluir</button>
        </div>
      </div>
    </section>
  </div>
</div>
</template>
