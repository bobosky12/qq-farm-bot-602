<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useToastStore } from '@/stores/toast'

const toastStore = useToastStore()
const { toasts } = storeToRefs(toastStore)

function getIcon(type: string) {
  switch (type) {
    case 'success': return 'i-carbon-checkmark-filled text-green-500'
    case 'error': return 'i-carbon-error-filled text-red-500'
    case 'warning': return 'i-carbon-warning-filled text-yellow-500'
    default: return 'i-carbon-information-filled text-blue-500'
  }
}

function getBorderColor(type: string) {
  switch (type) {
    case 'success': return 'border-green-500'
    case 'error': return 'border-red-500'
    case 'warning': return 'border-yellow-500'
    default: return 'border-blue-500'
  }
}
</script>

<template>
  <div class="pointer-events-none fixed right-3 top-20 z-[9997] max-w-[calc(100vw-1.5rem)] flex flex-col gap-2 md:right-4 md:top-24">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto max-w-full w-80 flex items-start gap-3 border-l-4 rounded-lg bg-[var(--surface-1)] p-4 shadow-lg transition-all duration-300"
        :class="getBorderColor(toast.type)"
        role="status"
      >
        <span :class="getIcon(toast.type)" class="mt-0.5 shrink-0 text-xl" aria-hidden="true" />
        <span class="flex-1 break-words text-sm text-[var(--theme-text)]">
          {{ toast.message }}
        </span>
        <button
          type="button"
          class="shrink-0 text-[var(--muted-text)] hover:text-[var(--theme-text)]"
          aria-label="关闭通知"
          @click="toastStore.remove(toast.id)"
        >
          <span class="i-carbon-close text-lg" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
