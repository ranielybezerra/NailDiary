<script setup>
import '@/styles/selecaoServico.css'
import '@/styles/button.css'
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { servicoService } from '@/services'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import LoadingSkeleton from '@/components/LoadingSkeleton.vue'
import { Sparkles, Check, ArrowRight, AlertCircle } from 'lucide-vue-next'
import TopBar from '@/components/TopBar.vue'
import { useToast } from '@/composables/useToast'

const { showError } = useToast()

const router = useRouter()

const services = ref([])
const selectedService = ref(null) // Apenas um serviço selecionado
const loading = ref(false)
const error = ref(null)
const mostrarTodosServicos = ref(false) // Controla se mostra todos ou apenas o selecionado

// Verificar se há serviço pré-selecionado (vindo do catálogo)
const verificarServicoPreSelecionado = () => {
  const servicoSalvo = sessionStorage.getItem('servicoSelecionado')
  if (servicoSalvo) {
    try {
      selectedService.value = JSON.parse(servicoSalvo)
      mostrarTodosServicos.value = false // Mostrar apenas o selecionado
      return true
    } catch (e) {
      console.error('Erro ao restaurar serviço:', e)
    }
  }
  return false
}

// Carregar serviços da API
const carregarServicos = async () => {
  loading.value = true
  error.value = null
  
  try {
    const response = await servicoService.listar(true) // apenas ativos
    services.value = response.data || []
    
    // Se não há serviço pré-selecionado, verificar se há um salvo
    if (!verificarServicoPreSelecionado()) {
      mostrarTodosServicos.value = true // Mostrar todos os serviços
    }
  } catch (err) {
    error.value = 'Erro ao carregar serviços. Tente novamente.'
    console.error('Erro ao carregar serviços:', err)
  } finally {
    loading.value = false
  }
}

const formatarPreco = (preco) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(parseFloat(preco))
}

const formatarDuracao = (minutos) => {
  if (minutos >= 1440) {
    const semanas = Math.floor(minutos / 10080)
    return semanas > 0 ? `${semanas} semana${semanas > 1 ? 's' : ''}` : `${Math.floor(minutos / 1440)} dia${Math.floor(minutos / 1440) > 1 ? 's' : ''}`
  }
  return `${minutos} min`
}

// Verificar se um serviço está selecionado
const isSelected = (serviceId) => {
  return selectedService.value?.id === serviceId
}

// Selecionar serviço (substitui o anterior se houver)
const selectService = (service) => {
  selectedService.value = service
  // Salvar no sessionStorage
  sessionStorage.setItem('servicoSelecionado', JSON.stringify(service))
  // Ao selecionar, mostrar apenas o selecionado
  mostrarTodosServicos.value = false
}

// Voltar para escolher outro serviço
const escolherOutroServico = () => {
  selectedService.value = null
  sessionStorage.removeItem('servicoSelecionado')
  mostrarTodosServicos.value = true
}

const handleNext = () => {
  if (!selectedService.value) {
    showError('Por favor, selecione um serviço')
    return
  }
  
  // Salvar serviço selecionado
  sessionStorage.setItem('servicoSelecionado', JSON.stringify(selectedService.value))
  router.push({ name: 'SelecaoDataHorario' })
}

onMounted(() => {
  carregarServicos()
})
</script>

<template>
  <div class="mobile-container">
    <div class="servico-page">
      <TopBar 
        title="NailDiary" 
        :subtitle="selectedService && !mostrarTodosServicos ? 'Confirme o serviço' : 'Selecione o serviço'"
        :back-route="selectedService && !mostrarTodosServicos ? { name: 'Catalogo' } : { name: 'Catalogo' }"
      />

      <!-- Se há serviço pré-selecionado, mostrar card detalhado -->
      <div v-if="selectedService && !mostrarTodosServicos" class="service-detail-card">
        <div class="detail-card-header">
          <h2 class="detail-card-title">Serviço Selecionado</h2>
          <button 
            class="btn-link-change" 
            @click="escolherOutroServico"
          >
            Escolher outro serviço
          </button>
        </div>
        
        <div class="detail-card-content">
          <div class="detail-icon">
            <Sparkles v-if="!selectedService.icone" :size="64" :stroke-width="1.5" />
            <span v-else style="font-size: 4rem;">{{ selectedService.icone }}</span>
          </div>
          
          <div class="detail-info">
            <h3 class="detail-name">{{ selectedService.nome }}</h3>
            
            <div v-if="selectedService.descricao" class="detail-description">
              {{ selectedService.descricao }}
            </div>
            
            <div class="detail-specs">
              <div class="detail-spec-item">
                <span class="detail-spec-label">Duração:</span>
                <span class="detail-spec-value">{{ formatarDuracao(selectedService.duracao) }}</span>
              </div>
              
              <div class="detail-spec-item">
                <span class="detail-spec-label">Preço:</span>
                <span class="detail-spec-value highlight">{{ formatarPreco(selectedService.preco) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Se não há serviço selecionado ou está mostrando todos, mostrar título normal -->
      <div v-else>
        <div class="step-title">Selecione o serviço desejado</div>
        <div class="step-subtitle">Escolha um serviço para agendar</div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="services-list">
        <div v-for="i in 4" :key="i" class="service-item">
          <LoadingSkeleton type="circle" width="28px" height="28px" />
          <LoadingSkeleton type="circle" width="60px" height="60px" />
          <div style="flex: 1;">
            <LoadingSkeleton type="text" :lines="2" />
          </div>
        </div>
      </div>
      
      <!-- Error State -->
      <div v-else-if="error" class="error">
        <AlertCircle :size="32" style="margin-bottom: 0.5rem; color: var(--error);" />
        {{ error }}
      </div>
      
      <!-- Services List - Mostrar apenas se não há serviço pré-selecionado ou se escolheu ver todos -->
      <div v-else-if="mostrarTodosServicos" class="services-list">
        <div
          v-for="service in services"
          :key="service.id"
          class="service-item"
          :class="{ selected: isSelected(service.id) }"
          @click="selectService(service)"
        >
          <div class="service-icon">
            <Sparkles v-if="!service.icone" :size="32" :stroke-width="1.5" />
            <span v-else style="font-size: 2rem;">{{ service.icone }}</span>
          </div>
          <div class="service-content">
            <div class="service-name" style="display: flex; align-items: center; justify-content: space-between;">
              <span>{{ service.nome }}</span>
              <Check v-if="isSelected(service.id)" :size="20" :stroke-width="3" style="color: var(--success); flex-shrink: 0;" />
            </div>
            <div v-if="service.descricao" class="service-description">{{ service.descricao }}</div>
            <div class="service-details">
              <span>{{ formatarDuracao(service.duracao) }}</span>
              <span class="service-price">{{ formatarPreco(service.preco) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="button-container">
        <button 
          v-if="selectedService"
          class="btn-primary" 
          @click="handleNext" 
        >
          Continuar com este serviço
          <ArrowRight :size="18" />
        </button>
        <button 
          v-else-if="mostrarTodosServicos"
          class="btn-primary" 
          @click="handleNext" 
          :disabled="!selectedService"
        >
          Próximo
          <ArrowRight :size="18" />
        </button>
      </div>
    </div>
  </div>
</template>
