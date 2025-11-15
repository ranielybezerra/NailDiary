<script setup>
import { X, AlertTriangle } from 'lucide-vue-next'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Confirmação'
  },
  message: {
    type: String,
    required: true
  },
  confirmText: {
    type: String,
    default: 'Confirmar'
  },
  cancelText: {
    type: String,
    default: 'Cancelar'
  }
})

const emit = defineEmits(['confirm', 'cancel', 'update:show'])

const handleConfirm = () => {
  emit('confirm')
  emit('update:show', false)
}

const handleCancel = () => {
  emit('cancel')
  emit('update:show', false)
}
</script>

<template>
  <Transition name="modal">
    <div v-if="show" class="confirm-modal-overlay" @click.self="handleCancel">
      <div class="confirm-modal-content">
        <button class="confirm-modal-close" @click="handleCancel" aria-label="Fechar">
          <X :size="20" />
        </button>
        
        <div class="confirm-modal-icon">
          <AlertTriangle :size="48" style="color: var(--warning);" />
        </div>
        
        <h3 class="confirm-modal-title">{{ title }}</h3>
        
        <p class="confirm-modal-message">{{ message }}</p>
        
        <div class="confirm-modal-actions">
          <button class="confirm-modal-btn cancel" @click="handleCancel">
            {{ cancelText }}
          </button>
          <button class="confirm-modal-btn confirm" @click="handleConfirm">
            {{ confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
@import '../styles/confirmModal.css';
</style>

