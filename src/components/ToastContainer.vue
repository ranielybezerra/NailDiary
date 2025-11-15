<script setup>
import { useToast } from '@/composables/useToast'
import Toast from './Toast.vue'
import { Teleport, TransitionGroup } from 'vue'

const { toasts, closeToast } = useToast()
</script>

<template>
  <Teleport to="body">
    <div class="toast-container">
      <TransitionGroup name="toast-list" tag="div">
        <Toast
          v-for="toast in toasts"
          :key="toast.id"
          :show="toast.show"
          :message="toast.message"
          :type="toast.type"
          :duration="0"
          @close="closeToast(toast.id)"
          @update:show="(val) => { if (!val) closeToast(toast.id) }"
        />
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-container {
  position: fixed;
  top: var(--spacing-lg);
  right: var(--spacing-lg);
  z-index: var(--z-tooltip);
  pointer-events: none;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  max-width: 500px;
}

.toast-container :deep(.toast) {
  pointer-events: all;
  position: relative;
  top: auto !important;
  right: auto !important;
}

/* Animações para lista de toasts */
.toast-list-enter-active,
.toast-list-leave-active {
  transition: all var(--transition-base);
}

.toast-list-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.toast-list-leave-to {
  opacity: 0;
  transform: translateX(100%);
}

.toast-list-move {
  transition: transform var(--transition-base);
}

/* Responsivo */
@media (max-width: 479px) {
  .toast-container {
    top: var(--spacing-md);
    right: var(--spacing-md);
    left: var(--spacing-md);
    max-width: none;
  }
}
</style>
