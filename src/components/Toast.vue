<script setup>
import { ref, onMounted, watch } from 'vue'
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-vue-next'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'info', // 'info', 'success', 'warning', 'error'
    validator: (value) => ['info', 'success', 'warning', 'error'].includes(value)
  },
  duration: {
    type: Number,
    default: 3000 // duração em ms
  }
})

const emit = defineEmits(['close', 'update:show'])

const isVisible = ref(props.show)

const close = () => {
  isVisible.value = false
  emit('close')
  emit('update:show', false)
}

let autoCloseTimer = null

const startAutoClose = () => {
  if (props.duration > 0) {
    autoCloseTimer = setTimeout(() => {
      close()
    }, props.duration)
  }
}

const clearAutoClose = () => {
  if (autoCloseTimer) {
    clearTimeout(autoCloseTimer)
    autoCloseTimer = null
  }
}

watch(() => props.show, (newValue) => {
  isVisible.value = newValue
  if (newValue) {
    startAutoClose()
  } else {
    clearAutoClose()
  }
})

onMounted(() => {
  if (props.show) {
    startAutoClose()
  }
})

const iconMap = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info
}

const Icon = iconMap[props.type] || Info

const typeStyles = {
  success: {
    bg: 'var(--success-bg)',
    border: 'var(--success)',
    icon: 'var(--success)',
    text: 'var(--dark)'
  },
  error: {
    bg: 'var(--error-bg)',
    border: 'var(--error)',
    icon: 'var(--error)',
    text: 'var(--dark)'
  },
  warning: {
    bg: 'var(--warning-bg)',
    border: 'var(--warning)',
    icon: 'var(--warning)',
    text: 'var(--dark)'
  },
  info: {
    bg: 'var(--info-bg)',
    border: 'var(--info)',
    icon: 'var(--info)',
    text: 'var(--dark)'
  }
}

const styles = typeStyles[props.type] || typeStyles.info
</script>

<template>
  <Transition name="toast">
    <div 
      v-if="isVisible" 
      class="toast"
      :style="{
        '--toast-bg': styles.bg,
        '--toast-border': styles.border,
        '--toast-icon': styles.icon,
        '--toast-text': styles.text
      }"
    >
      <div class="toast-icon">
        <Icon :size="20" :stroke-width="2" />
      </div>
      <p class="toast-message">{{ message }}</p>
      <button class="toast-close" @click="close" aria-label="Fechar">
        <X :size="16" />
      </button>
    </div>
  </Transition>
</template>

<style scoped>
@import '../styles/toast.css';
</style>


