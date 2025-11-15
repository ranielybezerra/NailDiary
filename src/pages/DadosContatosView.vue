<script setup>
import '@/styles/dadosContato.css'
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import TopBar from '@/components/TopBar.vue'
import { useToast } from '@/composables/useToast'

const { showError, showWarning } = useToast()

const router = useRouter()

const nome = ref('')
const email = ref('')
const telefone = ref('')
const observacoes = ref('')

// Obter serviço selecionado
const servicoSelecionado = computed(() => {
  const servico = sessionStorage.getItem('servicoSelecionado')
  return servico ? JSON.parse(servico) : null
})

const dataHoraSelecionada = computed(() => {
  const dataHora = sessionStorage.getItem('dataHoraSelecionada')
  return dataHora ? JSON.parse(dataHora) : null
})

// Verificar se tem dados necessários
const verificarDados = () => {
  if (!servicoSelecionado.value || !dataHoraSelecionada.value) {
    router.push({ name: 'SelecaoServico' })
    return false
  }
  return true
}

// Função para formatar telefone com máscara brasileira
const formatarTelefone = (valor) => {
  // Remove tudo que não é número
  const numeros = valor.replace(/\D/g, '')
  
  // Aplica a máscara conforme o tamanho
  if (numeros.length <= 2) {
    return numeros
  } else if (numeros.length <= 6) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`
  } else if (numeros.length <= 10) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 6)}-${numeros.slice(6)}`
  } else {
    // Telefone com 9 dígitos (celular)
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7, 11)}`
  }
}

// Handler para quando o usuário digita no campo de telefone
const handleTelefoneInput = (event) => {
  const valor = event.target.value
  const telefoneFormatado = formatarTelefone(valor)
  telefone.value = telefoneFormatado
  
  // Atualizar o valor do input diretamente para evitar problemas com v-model
  event.target.value = telefoneFormatado
}

// Restaurar dados se existirem
onMounted(() => {
  if (!verificarDados()) return
  
  // Restaurar dados do cliente se existirem
  const dadosSalvos = sessionStorage.getItem('dadosCliente')
  if (dadosSalvos) {
    try {
      const dados = JSON.parse(dadosSalvos)
      nome.value = dados.nome || ''
      email.value = dados.email || ''
      // Formatar telefone ao restaurar
      telefone.value = dados.telefone ? formatarTelefone(dados.telefone) : ''
      observacoes.value = dados.observacoes || ''
    } catch (e) {
      console.error('Erro ao restaurar dados:', e)
    }
  }
})

const handleNext = () => {
  if (!verificarDados()) return
  
  // Validação de campos obrigatórios
  if (!nome.value || !nome.value.trim()) {
    showError('Por favor, preencha o nome completo')
    return
  }

  if (!email.value || !email.value.trim()) {
    showError('Por favor, preencha o email')
    return
  }

  if (!telefone.value || !telefone.value.trim()) {
    showError('Por favor, preencha o telefone')
    return
  }

  // Validar formato do nome
  const nomeLimpo = nome.value.trim()
  if (nomeLimpo.length < 2) {
    showError('O nome deve ter pelo menos 2 caracteres')
    return
  }

  if (nomeLimpo.length > 100) {
    showError('O nome deve ter no máximo 100 caracteres')
    return
  }

  // Validar email
  const emailLimpo = email.value.trim().toLowerCase()
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(emailLimpo)) {
    showError('Por favor, insira um email válido')
    return
  }

  // Validar telefone (formato básico)
  // Remover todos os caracteres não numéricos para validar apenas os dígitos
  const telefoneNumeros = telefone.value.replace(/\D/g, '')
  
  if (telefoneNumeros.length < 10 || telefoneNumeros.length > 15) {
    showError('Por favor, insira um telefone válido (10 a 15 dígitos numéricos)')
    return
  }
  
  // Manter o formato original do telefone (com espaços, parênteses, etc)
  // O backend vai validar contando apenas os dígitos numéricos
  const telefoneLimpo = telefone.value.trim()

  // Validar observações se preenchidas
  const observacoesLimpo = observacoes.value ? observacoes.value.trim() : ''
  if (observacoesLimpo.length > 500) {
    showError('As observações devem ter no máximo 500 caracteres')
    return
  }

  // Validar data/hora selecionada
  if (!dataHoraSelecionada.value || !dataHoraSelecionada.value.dataHoraCompleta) {
    showError('Erro: data/hora não encontrada. Por favor, volte e selecione novamente.')
    router.push({ name: 'SelecaoDataHorario' })
    return
  }

  // Validar formato da data/hora
  const dataHora = new Date(dataHoraSelecionada.value.dataHoraCompleta)
  if (isNaN(dataHora.getTime())) {
    showError('Erro: data/hora inválida. Por favor, volte e selecione novamente.')
    router.push({ name: 'SelecaoDataHorario' })
    return
  }

  // Validar se a data não é no passado
  const agora = new Date()
  agora.setMinutes(agora.getMinutes() - 30) // Permitir agendamentos até 30min no passado (margem de erro)
  if (dataHora < agora) {
    showWarning('Não é possível agendar para uma data/hora no passado. Por favor, selecione uma data futura.')
    router.push({ name: 'SelecaoDataHorario' })
    return
  }

  // Validar serviço selecionado
  if (!servicoSelecionado.value) {
    showError('Erro: nenhum serviço selecionado. Por favor, volte e selecione um serviço.')
    router.push({ name: 'SelecaoServico' })
    return
  }

  // Validar serviço
  if (!servicoSelecionado.value.id || !servicoSelecionado.value.nome) {
    showError('Erro: dados de serviço inválidos. Por favor, selecione o serviço novamente.')
    router.push({ name: 'SelecaoServico' })
    return
  }

  // Todos os dados validados - salvar
  const dadosCliente = {
    nome: nomeLimpo,
    email: emailLimpo,
    telefone: telefoneLimpo,
    observacoes: observacoesLimpo || null
  }
  
  sessionStorage.setItem('dadosCliente', JSON.stringify(dadosCliente))
  
  // Avançar para confirmação
  router.push({ name: 'ConfirmacaoAgendamento' })
}
</script>

<template>
  <div class="mobile-container">
    <div class="dados-page">
      <TopBar 
        title="NailDiary" 
        subtitle="Preencha seus dados"
        :back-route="{ name: 'SelecaoDataHorario' }"
      />

      <form class="form-container" @submit.prevent="handleNext">
        <div class="form-group">
          <label class="form-label">Nome completo *</label>
          <input
            type="text"
            class="form-input"
            placeholder="Seu nome completo"
            v-model="nome"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">E-mail *</label>
          <input
            type="email"
            class="form-input"
            placeholder="seu@email.com"
            v-model="email"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">Telefone *</label>
          <input
            type="tel"
            class="form-input"
            placeholder="(11) 99999-9999"
            v-model="telefone"
            @input="handleTelefoneInput"
            maxlength="15"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">Observações (opcional)</label>
          <textarea
            class="form-input"
            placeholder="Alguma observação especial?"
            v-model="observacoes"
            rows="3"
          ></textarea>
        </div>

        <button type="submit" class="btn-primary" @click="handleNext">
          Próximo
          <ArrowRight :size="18" />
        </button>
      </form>
    </div>
  </div>
</template>
