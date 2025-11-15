import { ref } from 'vue'

const showConfirm = ref(false)
const confirmConfig = ref({
  title: 'Confirmação',
  message: '',
  confirmText: 'Confirmar',
  cancelText: 'Cancelar'
})

let resolvePromise = null

export const useConfirmModal = () => {
  const showConfirmDialog = (message, options = {}) => {
    return new Promise((resolve) => {
      confirmConfig.value = {
        title: options.title || 'Confirmação',
        message: message,
        confirmText: options.confirmText || 'Confirmar',
        cancelText: options.cancelText || 'Cancelar'
      }
      showConfirm.value = true
      resolvePromise = resolve
    })
  }

  const handleConfirm = () => {
    showConfirm.value = false
    if (resolvePromise) {
      resolvePromise(true)
      resolvePromise = null
    }
  }

  const handleCancel = () => {
    showConfirm.value = false
    if (resolvePromise) {
      resolvePromise(false)
      resolvePromise = null
    }
  }

  return {
    showConfirm,
    confirmConfig,
    showConfirmDialog,
    handleConfirm,
    handleCancel
  }
}

