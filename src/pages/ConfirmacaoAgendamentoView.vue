<script setup>
import '@/styles/confirmacaoAgendamento.css'
import '@/styles/button.css'
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { agendamentoService } from '@/services'
import { CheckCircle, Lock, AlertTriangle } from 'lucide-vue-next'
import TopBar from '@/components/TopBar.vue'
import { useToast } from '@/composables/useToast'

const { showError } = useToast()

const router = useRouter()

const loading = ref(false)
const error = ref(null)
const agendamentoCriado = ref(null)

// Obter o serviço selecionado
const servicoSelecionado = computed(() => {
  const servico = sessionStorage.getItem('servicoSelecionado')
  return servico ? JSON.parse(servico) : null
})

const dataHoraSelecionada = computed(() => {
  const dataHora = sessionStorage.getItem('dataHoraSelecionada')
  return dataHora ? JSON.parse(dataHora) : null
})

const dadosCliente = computed(() => {
  const dados = sessionStorage.getItem('dadosCliente')
  return dados ? JSON.parse(dados) : null
})


const formatarDuracao = (minutos) => {
  if (minutos >= 60) {
    const horas = Math.floor(minutos / 60)
    const mins = minutos % 60
    return mins > 0 ? `${horas}h${mins}min` : `${horas}h`
  }
  return `${minutos}min`
}

// Obter PIN do agendamento
const pinVerificacao = computed(() => {
  if (agendamentoCriado.value && agendamentoCriado.value.pinVerificacao) {
    return agendamentoCriado.value.pinVerificacao
  }
  return null
})

const agendamento = computed(() => {
  if (agendamentoCriado.value) {
    return {
      servico: agendamentoCriado.value.servico?.nome || 'Serviço',
      data: new Date(dataHoraSelecionada.value.dataHoraCompleta).toLocaleDateString('pt-BR'),
      horario: dataHoraSelecionada.value.horario,
      duracao: formatarDuracao(servicoSelecionado.value?.duracao || 0),
      valor: new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      }).format(parseFloat(servicoSelecionado.value?.preco || 0)),
      cliente: dadosCliente.value.nome,
      contato: `${dadosCliente.value.email}\n${dadosCliente.value.telefone}`,
      protocolo: agendamentoCriado.value.id
    }
  }
  
  if (!servicoSelecionado.value || !dataHoraSelecionada.value || !dadosCliente.value) {
    return null
  }

  return {
    servico: servicoSelecionado.value.nome,
    data: new Date(dataHoraSelecionada.value.dataHoraCompleta).toLocaleDateString('pt-BR'),
    horario: dataHoraSelecionada.value.horario,
    duracao: formatarDuracao(servicoSelecionado.value.duracao),
    valor: new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(parseFloat(servicoSelecionado.value.preco)),
    cliente: dadosCliente.value.nome,
    contato: `${dadosCliente.value.email}\n${dadosCliente.value.telefone}`,
    protocolo: null
  }
})

const formatarData = (dataISO) => {
  return new Date(dataISO).toLocaleDateString('pt-BR')
}

const formatarPreco = (preco) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(parseFloat(preco))
}

// Criar o agendamento
const handleConfirmar = async () => {
  if (!servicoSelecionado.value || !dataHoraSelecionada.value || !dadosCliente.value) {
    showError('Dados incompletos. Por favor, refaça o agendamento.')
    router.push({ name: 'SelecaoServico' })
    return
  }

  loading.value = true
  error.value = null

  try {
    // Garantir que a dataHora está no formato ISO 8601 correto
    let dataHora = dataHoraSelecionada.value.dataHoraCompleta
    
    // Se não estiver em formato ISO, converter
    if (dataHora && !dataHora.includes('T')) {
      const horario = dataHoraSelecionada.value.horario || '12:00'
      dataHora = new Date(`${dataHoraSelecionada.value.data}T${horario}`).toISOString()
    } else if (dataHora) {
      // Garantir que está em formato ISO válido
      const dataHoraObj = new Date(dataHora)
      if (isNaN(dataHoraObj.getTime())) {
        throw new Error('Data/hora inválida')
      }
      dataHora = dataHoraObj.toISOString()
    } else {
      throw new Error('Data/hora não encontrada')
    }
    
    // Verificar disponibilidade FINAL antes de criar o agendamento
    // Isso previne race conditions onde outro agendamento foi criado entre a seleção e a confirmação
    try {
      await agendamentoService.verificarHorariosDisponiveis(dataHora, servicoSelecionado.value.id)
    } catch (err) {
      throw new Error(`O horário selecionado não está mais disponível. Por favor, selecione outro horário.`)
    }
    
    // Criar o agendamento
    const agendamentoData = {
      servicoId: servicoSelecionado.value.id,
      clienteNome: dadosCliente.value.nome.trim(),
      clienteEmail: dadosCliente.value.email.trim().toLowerCase(),
      clienteTelefone: dadosCliente.value.telefone.trim(),
      dataHora: dataHora,
      observacoes: dadosCliente.value.observacoes && dadosCliente.value.observacoes.trim().length > 0 
        ? dadosCliente.value.observacoes.trim() 
        : null
    }

    console.log('Enviando agendamento:', JSON.stringify(agendamentoData, null, 2))
    
    const response = await agendamentoService.criar(agendamentoData)
    agendamentoCriado.value = response.data

    // Limpar dados do sessionStorage
    sessionStorage.removeItem('servicoSelecionado')
    sessionStorage.removeItem('dataHoraSelecionada')
    sessionStorage.removeItem('dadosCliente')

    // Não redirecionar automaticamente - mostrar informações de verificação
    // O usuário verá o PIN e link na tela
  } catch (err) {
    error.value = err.message || 'Erro ao confirmar agendamento. Tente novamente.'
    console.error('Erro ao criar agendamento:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  // Verificar se todos os dados estão presentes
  if (!servicoSelecionado.value || !dataHoraSelecionada.value || !dadosCliente.value) {
    // Redirecionar para a primeira etapa faltante
    if (!servicoSelecionado.value) {
      router.push({ name: 'SelecaoServico' })
    } else if (!dataHoraSelecionada.value) {
      router.push({ name: 'SelecaoDataHorario' })
    } else {
      router.push({ name: 'DadosContatos' })
    }
  }
})
</script>

<template>
  <div class="mobile-container">
    <div class="confirmacao-page">
      <TopBar 
        title="NailDiary" 
        subtitle="Confirme seu agendamento"
        :back-route="{ name: 'DadosContatos' }"
      />

      <div v-if="error" class="error-message">{{ error }}</div>

      <div v-if="agendamento" class="confirmation-card">
        <CheckCircle :size="64" class="confirmation-icon" style="color: var(--success);" />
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
          <span class="detail-value highlight">{{ agendamento.valor }}</span>
        </div>

        <div class="detail-item">
          <span class="detail-label">Cliente:</span>
          <span class="detail-value">{{ agendamento.cliente }}</span>
        </div>

        <div class="detail-item">
          <span class="detail-label">Contato:</span>
          <span class="detail-value" style="white-space: pre-line">{{ agendamento.contato }}</span>
        </div>

        <div v-if="agendamentoCriado" class="protocol">
          <div>Seu protocolo:</div>
          <div class="protocol-code">{{ agendamento.protocolo }}</div>
        </div>
      </div>

      <!-- Informações de Verificação -->
      <div v-if="agendamentoCriado && pinVerificacao" class="verificacao-card">
        <Lock :size="48" class="verificacao-icon" />
        <div class="verificacao-title">Guarde estas informações!</div>
        <div class="verificacao-subtitle">Use para verificar seu agendamento depois</div>
        
        <div class="pin-section">
          <div class="pin-label">Seu PIN de verificação:</div>
          <div class="pin-code">{{ pinVerificacao }}</div>
          <div class="pin-hint">Anote este número de 4 dígitos</div>
        </div>

        <div class="verificacao-warning">
          <AlertTriangle :size="18" style="display: inline-block; vertical-align: middle; margin-right: 4px;" />
          Guarde estas informações em local seguro. Você precisará delas para verificar seu agendamento.
        </div>
      </div>

      <button 
        v-if="!agendamentoCriado"
        class="btn-primary" 
        @click="handleConfirmar"
        :disabled="loading || !agendamento"
      >
        {{ loading ? 'Confirmando...' : 'Confirmar Agendamento' }}
      </button>

      <button 
        v-else
        class="btn-primary" 
        @click="() => router.push({ name: 'Catalogo' })"
      >
        Voltar ao Início
      </button>
    </div>
  </div>
</template>
