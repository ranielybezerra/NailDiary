<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { servicoService } from '@/services'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import LoadingSkeleton from '@/components/LoadingSkeleton.vue'
import { Sparkles, AlertCircle, Search } from 'lucide-vue-next'
import TopBar from '@/components/TopBar.vue'
import '@/styles/catalogo.css'

const router = useRouter()

const services = ref([])
const loading = ref(false)
const error = ref(null)
const searchQuery = ref('')

// Carregar serviços da API
const carregarServicos = async () => {
  loading.value = true
  error.value = null
  
  try {
    const response = await servicoService.listar(true) // apenas ativos
    services.value = response.data || []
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
  return `${minutos}min`
}

const handleAgendar = (service) => {
  // Salvar serviço selecionado no sessionStorage
  sessionStorage.setItem('servicoSelecionado', JSON.stringify(service))
  router.push({ name: 'SelecaoServico' })
}

const servicesFiltrados = computed(() => {
  if (!searchQuery.value) return services.value
  const query = searchQuery.value.toLowerCase()
  return services.value.filter(service => 
    service.nome.toLowerCase().includes(query) ||
    (service.descricao && service.descricao.toLowerCase().includes(query))
  )
})

onMounted(() => {
  carregarServicos()
})
</script>

<template>
  <div class="mobile-container">
    <div class="catalogo-page">
      <TopBar title="NailDiary" :show-back="false" />
      
      <div class="search-bar">
        <input 
          type="text" 
          placeholder="Buscar serviços..." 
          v-model="searchQuery"
        />
      </div>

    <main class="services-container">
      <!-- Loading State -->
      <div v-if="loading" class="services-grid">
        <div v-for="i in 6" :key="i" class="service-card">
          <LoadingSkeleton type="card" height="180px" />
          <div class="service-info">
            <LoadingSkeleton type="text" :lines="2" />
            <LoadingSkeleton type="button" height="48px" />
          </div>
        </div>
      </div>
      
      <!-- Error State -->
      <div v-else-if="error" class="error">
        <AlertCircle :size="32" style="margin-bottom: 0.5rem; color: var(--error);" />
        {{ error }}
      </div>
      
      <!-- Empty State -->
      <div v-else-if="servicesFiltrados.length === 0" class="empty">
        <Search :size="48" style="margin-bottom: 1rem; opacity: 0.5; color: var(--gray-400);" />
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Nenhum serviço encontrado</div>
        <div style="font-size: 0.9rem; color: var(--gray-500);">
          {{ searchQuery ? 'Tente buscar com outros termos' : 'Não há serviços disponíveis no momento' }}
        </div>
      </div>
      
      <!-- Services Grid -->
      <div v-else class="services-grid">
        <div
          class="service-card"
          v-for="service in servicesFiltrados"
          :key="service.id"
          @click="handleAgendar(service)"
        >
          <div class="service-image">
            <Sparkles v-if="!service.icone" :size="48" :stroke-width="1.5" />
            <span v-else style="font-size: 3rem;">{{ service.icone }}</span>
          </div>
          <div class="service-info">
            <div class="service-name">{{ service.nome }}</div>
            <div v-if="service.descricao" class="service-description">{{ service.descricao }}</div>
            <div class="service-details">
              <span>Duração: {{ formatarDuracao(service.duracao) }}</span>
              <span class="service-price">{{ formatarPreco(service.preco) }}</span>
            </div>
            <button class="btn-agendar" @click.stop="handleAgendar(service)">Agendar</button>
          </div>
        </div>
      </div>
    </main>
    </div>
  </div>
</template>
