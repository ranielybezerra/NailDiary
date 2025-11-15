<script setup>
import { ArrowLeft } from 'lucide-vue-next'
import { useRouter } from 'vue-router'

const props = defineProps({
  title: {
    type: String,
    default: 'NailDiary'
  },
  showBack: {
    type: Boolean,
    default: true
  },
  backRoute: {
    type: [String, Object],
    default: '/'
  },
  subtitle: {
    type: String,
    default: ''
  }
})

const router = useRouter()

const handleBack = () => {
  if (typeof props.backRoute === 'string') {
    router.push(props.backRoute)
  } else {
    router.push(props.backRoute)
  }
}
</script>

<template>
  <header class="topbar">
    <div class="topbar-content">
      <button 
        v-if="showBack" 
        class="topbar-back-btn" 
        @click="handleBack"
        aria-label="Voltar"
      >
        <ArrowLeft :size="20" />
      </button>
      <div class="topbar-title-section">
        <h1 class="topbar-title">{{ title }}</h1>
        <p v-if="subtitle" class="topbar-subtitle">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.actions" class="topbar-actions">
        <slot name="actions"></slot>
      </div>
    </div>
  </header>
</template>

<style scoped>
@import '../styles/topbar.css';
</style>

