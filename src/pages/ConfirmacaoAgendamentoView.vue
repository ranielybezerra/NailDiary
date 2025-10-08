<script setup>
import '@/styles/confirmacaoAgendamento.css'
import "@/styles/button.css"
import {useRouter} from 'vue-router'
const router = useRouter()

const agendamento = {
  servico: 'Manicure Completa',
  data: '14/06/2023',
  horario: '12:00',
  duracao: '45 minutos',
  valor: 'R$ 35,00',
  cliente: 'Maria Silva',
  contato: 'maria@email.com\n(11) 99999-9999',
  protocolo: 'NAIL202306141200'
}


const handleConfirmar = () => {
  alert('✅ Agendamento confirmado com sucesso!')
  router.push('/')
}
</script>

<template>
    <div class="mobile-container">
  <div class="confirmacao-page">
    <header class="header">
      <router-link to="/dados-contato" class="back-btn">←</router-link>
      <div class="logo">NailDiary</div>
      <div class="progress-bar">
        <div class="progress"></div>
      </div>
    </header>

    <div class="step-title">Confirme seu agendamento</div>

    <div class="confirmation-card">
      <div class="confirmation-icon">✅</div>
      <div class="confirmation-title">Resumo do Agendamento</div>

      <div class="detail-item">
        <span class="detail-label">Serviço:</span>
        <span class="detail-value">{{ agendamento.servico }}</span>
      </div>

      <div class="detail-item">
        <span class="detail-label">Data:</span>
        <span class="detail-value">{{ agendamento.data }}</span>
      </div>

      <div class="detail-item">
        <span class="detail-label">Horário:</span>
        <span class="detail-value">{{ agendamento.horario }}</span>
      </div>

      <div class="detail-item">
        <span class="detail-label">Duração:</span>
        <span class="detail-value">{{ agendamento.duracao }}</span>
      </div>

      <div class="detail-item">
        <span class="detail-label">Valor:</span>
        <span class="detail-value">{{ agendamento.valor }}</span>
      </div>

      <div class="detail-item">
        <span class="detail-label">Cliente:</span>
        <span class="detail-value">{{ agendamento.cliente }}</span>
      </div>

      <div class="detail-item">
        <span class="detail-label">Contato:</span>
        <span class="detail-value" style="white-space: pre-line">{{ agendamento.contato }}</span>
      </div>

      <div class="protocol">
        <div>Seu protocolo:</div>
        <div class="protocol-code">{{ agendamento.protocolo }}</div>
      </div>
    </div>

    <button class="btn-primary" @click="handleConfirmar">
      Confirmar Agendamento
    </button>
  </div>
</div>
</template>
