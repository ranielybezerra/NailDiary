<script setup>
import '@/styles/verificarAgendamento.css'
import '@/styles/button.css'
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { agendamentoService } from '@/services'
import { Search, XCircle, CheckCircle } from 'lucide-vue-next'
import TopBar from '@/components/TopBar.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const error = ref(null)
const agendamento = ref(null)
const pin = ref('')
const modoVerificacao = ref('pin') // 'pin' ou 'token'

// Verificar se há token na URL
onMounted(async () => {
  const token = route.params.token
  if (token) {
    modoVerificacao.value = 'token'
    await verificarPorToken(token)
  }
})

const verificarPorToken = async (token) => {
  loading.value = true
  error.value = null
  agendamento.value = null

  try {
    const response = await agendamentoService.verificarPorToken(token)
    agendamento.value = response.data
  } catch (err) {
    error.value = err.message || 'Agendamento não encontrado com este token'
    console.error('Erro ao verificar por token:', err)
  } finally {
    loading.value = false
  }
}

const verificarPorPIN = async () => {
  if (!pin.value || pin.value.length !== 4) {
    error.value = 'Por favor, informe um PIN de 4 dígitos'
    return
  }

  loading.value = true
  error.value = null
  agendamento.value = null

  try {
    const response = await agendamentoService.verificarPorPIN(pin.value)
    agendamento.value = response.data
  } catch (err) {
    error.value = err.message || 'Agendamento não encontrado com este PIN'
    console.error('Erro ao verificar por PIN:', err)
  } finally {
    loading.value = false
  }
}

const formatarData = (dataHora) => {
  const date = new Date(dataHora)
  return date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const formatarHora = (dataHora) => {
  const date = new Date(dataHora)
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatarStatus = (status) => {
  const statusMap = {
    'PENDENTE': { texto: 'Pendente', cor: '#ff9800' },
    'CONFIRMADO': { texto: 'Confirmado', cor: '#4caf50' },
    'CANCELADO': { texto: 'Cancelado', cor: '#f44336' },
    'CONCLUIDO': { texto: 'Concluído', cor: '#2196f3' }
  }
  return statusMap[status] || { texto: status, cor: '#666' }
}

const formatarPreco = (preco) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(preco)
}
</script>

<template>
  <div class="mobile-container">
    <div class="verificar-page">
      <TopBar 
        title="NailDiary" 
        subtitle="Verificar agendamento"
      />

      <!-- Formulário de Verificação por PIN -->
      <div v-if="!agendamento && modoVerificacao === 'pin'" class="verificacao-form">
          <Search :size="64" class="form-icon" style="color: var(--primary);" />
        <div class="form-title">Informe seu PIN</div>
        <div class="form-subtitle">Digite o PIN de 4 dígitos que você recebeu ao criar o agendamento</div>

        <div v-if="error" class="error-message">{{ error }}</div>

        <div class="pin-input-container">
          <input
            type="text"
            v-model="pin"
            class="pin-input"
            placeholder="0000"
            maxlength="4"
            pattern="[0-9]{4}"
            @keyup.enter="verificarPorPIN"
            @input="pin = pin.replace(/\D/g, '')"
          />
        </div>

        <button
          class="btn-primary"
          @click="verificarPorPIN"
          :disabled="loading || pin.length !== 4"
        >
          {{ loading ? 'Verificando...' : 'Verificar' }}
        </button>

        <div class="help-text">
          Não tem o PIN? Entre em contato conosco pelo telefone ou email informado no agendamento.
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading && modoVerificacao === 'token'" class="loading-container">
        <div class="loading-spinner"></div>
        <div class="loading-text">Verificando agendamento...</div>
      </div>

      <!-- Erro -->
      <div v-if="error && modoVerificacao === 'token'" class="error-card">
          <XCircle :size="64" class="error-icon" style="color: var(--error);" />
        <div class="error-title">Agendamento não encontrado</div>
        <div class="error-message">{{ error }}</div>
        <button class="btn-primary" @click="router.push('/')">
          Voltar ao Início
        </button>
      </div>

      <!-- Resultado do Agendamento -->
      <div v-if="agendamento" class="agendamento-card">
          <CheckCircle :size="64" class="card-icon" style="color: var(--success);" />
        <div class="card-title">Agendamento Encontrado</div>

        <div class="agendamento-info">
          <div class="info-item">
            <span class="info-label">Cliente:</span>
            <span class="info-value">{{ agendamento.clienteNome }}</span>
          </div>

          <div class="info-item">
            <span class="info-label">Serviço:</span>
            <span class="info-value">{{ agendamento.servico?.nome }}</span>
          </div>

          <div class="info-item">
            <span class="info-label">Data:</span>
            <span class="info-value">{{ formatarData(agendamento.dataHora) }}</span>
          </div>

          <div class="info-item">
            <span class="info-label">Horário:</span>
            <span class="info-value">{{ formatarHora(agendamento.dataHora) }}</span>
          </div>

          <div class="info-item">
            <span class="info-label">Duração:</span>
            <span class="info-value">{{ agendamento.servico?.duracao }} minutos</span>
          </div>

          <div class="info-item">
            <span class="info-label">Valor:</span>
            <span class="info-value highlight">{{ formatarPreco(agendamento.servico?.preco) }}</span>
          </div>

          <div class="info-item">
            <span class="info-label">Status:</span>
            <span 
              class="status-badge"
              :style="{ backgroundColor: formatarStatus(agendamento.status).cor }"
            >
              {{ formatarStatus(agendamento.status).texto }}
            </span>
          </div>

          <div v-if="agendamento.observacoes" class="info-item">
            <span class="info-label">Observações:</span>
            <span class="info-value">{{ agendamento.observacoes }}</span>
          </div>

          <div class="info-item">
            <span class="info-label">Contato:</span>
            <span class="info-value">
              {{ agendamento.clienteEmail }}<br>
              {{ agendamento.clienteTelefone }}
            </span>
          </div>
        </div>

        <div class="card-actions">
          <button class="btn-primary" @click="router.push('/')">
            Voltar ao Início
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

