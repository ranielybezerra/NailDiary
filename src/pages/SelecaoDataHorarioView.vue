<script setup>
import '@/styles/selecaoDataHorario.css'
import '@/styles/button.css'
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { agendamentoService, configuracaoService } from '@/services'
import TopBar from '@/components/TopBar.vue'
import { useToast } from '@/composables/useToast'

const { showError, showWarning } = useToast()

const router = useRouter()

// Estados
const selectedDay = ref(null)
const selectedTime = ref(null)
const selectedDate = ref(null)
const unavailableTimes = ref([])
const loading = ref(false)
const config = ref({
  diasDisponiveis: [2, 3, 4, 5, 6],
  horarioInicio: 8,
  horarioFim: 18
})

// Serviço selecionado
const servico = computed(() => {
  const saved = sessionStorage.getItem('servicoSelecionado')
  return saved ? JSON.parse(saved) : null
})

// Mês atual
const monthName = computed(() => {
  return new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
})

// Dias do calendário
const calendarDays = computed(() => {
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  
  const ano = hoje.getFullYear()
  const mes = hoje.getMonth()
  const totalDias = new Date(ano, mes + 1, 0).getDate()
  
  const primeiroDia = new Date(ano, mes, 1)
  let offset = primeiroDia.getDay()
  offset = offset === 0 ? 6 : offset - 1
  
  const dias = []
  
  // Espaços vazios
  for (let i = 0; i < offset; i++) {
    dias.push(null)
  }
  
  // Dias do mês
  for (let dia = 1; dia <= totalDias; dia++) {
    const data = new Date(ano, mes, dia)
    data.setHours(0, 0, 0, 0)
    
    const diaSemana = data.getDay()
    const disponivel = config.value.diasDisponiveis.includes(diaSemana)
    const passado = data < hoje
    
    dias.push({
      numero: dia,
      data: data,
      dataString: data.toISOString().split('T')[0],
      diaSemana: diaSemana,
      disponivel: disponivel && !passado,
      passado: passado
    })
  }
  
  return dias
})

// Horários disponíveis
const horarios = computed(() => {
  const slots = []
  const inicio = config.value.horarioInicio || 8
  const fim = config.value.horarioFim || 18
  
  for (let h = inicio; h < fim; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`)
  }
  
  return slots
})

// Verificar horários ocupados
const carregarHorariosOcupados = async (data) => {
  if (!data) {
    unavailableTimes.value = []
    return
  }
  
  loading.value = true
  unavailableTimes.value = []
  
  try {
    const response = await agendamentoService.buscarHorariosOcupados(data)
    const ocupados = response.data?.horariosOcupados || []
    
    unavailableTimes.value = ocupados.map(h => {
      if (/^\d{2}:\d{2}$/.test(h)) return h
      const d = new Date(h)
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    })
  } catch (err) {
    console.error('Erro:', err)
    unavailableTimes.value = []
  } finally {
    loading.value = false
  }
}

// Selecionar dia
const selecionarDia = (dia) => {
  if (!dia) {
    return
  }
  
  // Verificar se é data do passado
  if (dia.passado) {
    showWarning('Data inválida')
    return
  }
  
  // Verificar se o dia da semana está disponível
  if (!dia.disponivel) {
    showWarning('Data inválida')
    return
  }
  
  selectedDay.value = dia.numero
  selectedDate.value = dia.dataString
  selectedTime.value = null
  carregarHorariosOcupados(dia.dataString)
}

// Selecionar horário
const selecionarHorario = (horario) => {
  if (horarioOcupado(horario)) {
    showWarning('Este horário não está disponível.')
    return
  }
  selectedTime.value = horario
}

// Verificar se horário está ocupado
const horarioOcupado = (horario) => {
  return unavailableTimes.value.includes(horario)
}

// Continuar
const continuar = async () => {
  if (!selectedDay.value || !selectedTime.value) {
    showError('Por favor, selecione data e horário')
    return
  }
  
  if (horarioOcupado(selectedTime.value)) {
    showWarning('Este horário não está disponível.')
    return
  }
  
  const dataHora = new Date(`${selectedDate.value}T${selectedTime.value}`)
  
  if (isNaN(dataHora.getTime())) {
    showError('Data/hora inválida.')
    return
  }

  if (servico.value) {
    loading.value = true
    try {
      // Recarregar horários ocupados antes de verificar para garantir dados atualizados
      await carregarHorariosOcupados(selectedDate.value)
      
      // Verificar novamente se o horário ainda está disponível após recarregar
      if (horarioOcupado(selectedTime.value)) {
        showError('Este horário não está mais disponível. Por favor, selecione outro.')
        loading.value = false
        return
      }
      
      // Verificar disponibilidade no backend
      await agendamentoService.verificarHorariosDisponiveis(
        dataHora.toISOString(),
        servico.value.id
      )
      
      sessionStorage.setItem('dataHoraSelecionada', JSON.stringify({
        data: selectedDate.value,
        horario: selectedTime.value,
        dataHoraCompleta: dataHora.toISOString()
      }))
      
      router.push({ name: 'DadosContatos' })
    } catch (err) {
      showError(err.message || 'Este horário não está disponível.')
      loading.value = false
    }
  } else {
    sessionStorage.setItem('dataHoraSelecionada', JSON.stringify({
      data: selectedDate.value,
      horario: selectedTime.value,
      dataHoraCompleta: dataHora.toISOString()
    }))
    router.push({ name: 'DadosContatos' })
  }
}

// Inicialização
onMounted(async () => {
  if (!servico.value) {
    router.push({ name: 'SelecaoServico' })
    return
  }
  
  try {
    const response = await configuracaoService.obterDisponibilidade()
    if (response.data) {
      config.value = {
        diasDisponiveis: response.data.diasDisponiveis || [2, 3, 4, 5, 6],
        horarioInicio: response.data.horarioInicio || 8,
        horarioFim: response.data.horarioFim || 18
      }
    }
  } catch (err) {
    console.error('Erro ao carregar configurações:', err)
  }
  
  const salvo = sessionStorage.getItem('dataHoraSelecionada')
  if (salvo) {
    try {
      const dataHora = JSON.parse(salvo)
      selectedDate.value = dataHora.data
      selectedTime.value = dataHora.horario
      
      const dia = calendarDays.value.find(d => d && d.dataString === dataHora.data)
      if (dia) {
        selectedDay.value = dia.numero
        await carregarHorariosOcupados(dataHora.data)
      }
    } catch (e) {
      console.error('Erro ao restaurar:', e)
    }
  }
})
</script>

<template>
  <div class="page-container">
    <div class="page-content">
      <TopBar 
        title="NailDiary" 
        subtitle="Selecione data e horário"
        :back-route="{ name: 'SelecaoServico' }"
      />
      
      <!-- Calendário -->
      <section class="calendar-section">
        <div class="calendar-card">
          <div class="calendar-month">{{ monthName }}</div>
          
          <div class="calendar-weekdays">
            <div>Seg</div>
            <div>Ter</div>
            <div>Qua</div>
            <div>Qui</div>
            <div>Sex</div>
            <div>Sáb</div>
            <div>Dom</div>
          </div>
          
          <div class="calendar-days">
            <div
              v-for="(dia, i) in calendarDays"
              :key="i"
              class="calendar-day"
              :class="{
                'day-selected': dia && selectedDay === dia.numero,
                'day-empty': !dia,
                'day-disabled': dia && (!dia.disponivel || dia.passado)
              }"
              @click="dia && selecionarDia(dia)"
            >
              <span v-if="dia">{{ dia.numero }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Horários -->
      <section class="times-section">
        <h3 class="times-title">Horários disponíveis</h3>
        
        <div v-if="loading" class="times-loading">
          Verificando disponibilidade...
        </div>
        
        <div v-else-if="!selectedDate" class="times-empty">
          Selecione uma data para ver os horários
        </div>
        
        <div v-else class="times-grid">
          <button
            v-for="horario in horarios"
            :key="horario"
            type="button"
            class="time-btn"
            :class="{
              'time-selected': selectedTime === horario,
              'time-disabled': horarioOcupado(horario)
            }"
            @click="selecionarHorario(horario)"
            :disabled="horarioOcupado(horario)"
          >
            {{ horario }}
          </button>
        </div>
      </section>
      
      <!-- Botão -->
      <div class="button-section">
        <button 
          type="button"
          class="btn-primary" 
          @click="continuar"
          :disabled="!selectedDay || !selectedTime || horarioOcupado(selectedTime) || loading"
        >
          {{ loading ? 'Verificando...' : 'Continuar' }}
        </button>
      </div>
    </div>
  </div>
</template>
