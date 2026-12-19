<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useToastStore } from '@/stores/toast'

const toastStore = useToastStore()
const { toasts } = storeToRefs(toastStore)

function getIcon(type: string) {
  switch (type) {
    case 'success': return 'i-carbon-checkmark-filled text-[var(--ui-success)]'
    case 'error': return 'i-carbon-error-filled text-[var(--ui-danger)]'
    case 'warning': return 'i-carbon-warning-filled text-[var(--ui-warning)]'
    default: return 'i-carbon-information-filled text-[var(--ui-blue)]'
  }
}

function getBorderColor(type: string) {
  switch (type) {
    case 'success': return 'border-[color-mix(in_srgb,var(--ui-success)_40%,transparent)]'
    case 'error': return 'border-[color-mix(in_srgb,var(--ui-danger)_40%,transparent)]'
    case 'warning': return 'border-[color-mix(in_srgb,var(--ui-warning-fill)_40%,transparent)]'
    default: return 'border-[color-mix(in_srgb,var(--ui-blue)_40%,transparent)]'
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
