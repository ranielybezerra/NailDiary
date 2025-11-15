import { ref } from 'vue'

// Estado global compartilhado
const toasts = ref([])
let toastId = 0

const showToast = (message, options = {}) => {
  const id = ++toastId
  const toast = {
    id,
    message,
    type: options.type || 'info',
    duration: options.duration || 3000,
    show: true
  }
  
  toasts.value.push(toast)
  
  // Auto remover após duração
  if (toast.duration > 0) {
    setTimeout(() => {
      removeToast(id)
    }, toast.duration)
  }
  
  return id
}

const showSuccess = (message, duration = 3000) => {
  return showToast(message, { type: 'success', duration })
}

const showError = (message, duration = 4000) => {
  return showToast(message, { type: 'error', duration })
}

const showWarning = (message, duration = 3500) => {
  return showToast(message, { type: 'warning', duration })
}

const showInfo = (message, duration = 3000) => {
  return showToast(message, { type: 'info', duration })
}

const removeToast = (id) => {
  const index = toasts.value.findIndex(t => t.id === id)
  if (index > -1) {
    toasts.value[index].show = false
    setTimeout(() => {
      toasts.value.splice(index, 1)
    }, 300) // Aguardar animação de saída
  }
}

const closeToast = (id) => {
  removeToast(id)
}

export const useToast = () => {
  return {
    toasts,
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    closeToast
  }
}

