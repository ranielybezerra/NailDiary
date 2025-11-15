<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { dicaService } from '@/services'
import { Lightbulb, X } from 'lucide-vue-next'
import TopBar from '@/components/TopBar.vue'
import '@/styles/dicasCuidados.css'

const router = useRouter()

const tips = ref([])
const loading = ref(false)
const error = ref(null)
const searchQuery = ref('')
const dicaSelecionada = ref(null)
const mostrarModal = ref(false)

// Carregar dicas da API
const carregarDicas = async () => {
  loading.value = true
  error.value = null
  
  try {
    const response = await dicaService.listar()
    tips.value = response.data || []
  } catch (err) {
    error.value = 'Erro ao carregar dicas. Tente novamente.'
    console.error('Erro ao carregar dicas:', err)
  } finally {
    loading.value = false
  }
}

const formatarData = (data) => {
  if (!data) return ''
  const date = new Date(data)
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

const readTip = (tip) => {
  dicaSelecionada.value = tip
  mostrarModal.value = true
}

const fecharModal = () => {
  mostrarModal.value = false
  dicaSelecionada.value = null
}

const tipsFiltradas = computed(() => {
  if (!searchQuery.value) return tips.value
  const query = searchQuery.value.toLowerCase()
  return tips.value.filter(tip => 
    tip.titulo.toLowerCase().includes(query) ||
    tip.conteudo.toLowerCase().includes(query)
  )
})

onMounted(() => {
  carregarDicas()
})
</script>

<template>
  <div class="mobile-container">
    <div class="dicas-page">
      <TopBar 
        title="NailDiary" 
        subtitle="Dicas e cuidados"
        :show-back="false"
      />
      
      <div class="search-bar">
        <input 
          type="text" 
          placeholder="Buscar dicas..." 
          v-model="searchQuery"
        />
      </div>

      <main class="tips-container">
        <div class="section-title">Dicas de Cuidados com as Unhas</div>

        <div v-if="loading" class="loading">Carregando dicas...</div>
        <div v-else-if="error" class="error">{{ error }}</div>
        <div v-else-if="tipsFiltradas.length === 0" class="empty">
          Nenhuma dica encontrada.
        </div>
        <div
          v-else
          v-for="tip in tipsFiltradas"
          :key="tip.id"
          class="tip-card"
        >
          <div class="tip-image">
            <Lightbulb :size="64" :stroke-width="1.5" style="color: var(--primary);" />
          </div>
          <div class="tip-info">
            <div class="tip-title">{{ tip.titulo }}</div>
            <div class="tip-excerpt">{{ tip.conteudo.substring(0, 100) }}...</div>
            <div class="tip-date">Publicado em: {{ formatarData(tip.dataPublicacao) }}</div>
            <button class="btn-primary btn-sm" @click="readTip(tip)">Ler mais</button>
          </div>
        </div>
      </main>

      <!-- Modal de Dica Completa -->
      <div v-if="mostrarModal && dicaSelecionada" class="modal-overlay" @click.self="fecharModal">
        <div class="modal-content">
          <button class="modal-close" @click="fecharModal">
            <X :size="20" />
          </button>
          <div class="modal-icon">
            <Lightbulb :size="64" :stroke-width="1.5" style="color: var(--primary); opacity: 0.3;" />
          </div>
          <div class="modal-title">{{ dicaSelecionada.titulo }}</div>
          <div class="modal-date">Publicado em: {{ formatarData(dicaSelecionada.dataPublicacao) }}</div>
          <div class="modal-body">{{ dicaSelecionada.conteudo }}</div>
          <button class="btn-primary" @click="fecharModal">Fechar</button>
        </div>
      </div>
    </div>
  </div>
</template>
