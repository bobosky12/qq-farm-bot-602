<script setup lang="ts">
import { computed, useAttrs, useId } from 'vue'

defineOptions({ inheritAttrs: false })

defineProps<{
  placeholder?: string
  label?: string
  disabled?: boolean
  rows?: number
}>()

const attrs = useAttrs()
const generatedId = useId()
const inputId = computed(() => String(attrs.id || generatedId))
const model = defineModel<string>()
</script>

<template>
  <div class="base-field">
    <label v-if="label" class="base-field__label" :for="inputId">
      {{ label }}
    </label>
    <textarea
      v-bind="attrs"
      :id="inputId"
      v-model="model"
      :rows="rows || 3"
      :placeholder="placeholder"
      :disabled="disabled"
      class="base-textarea w-full border border-[var(--surface-border-strong)] rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60"
    />
  </div>
</template>

<style scoped>
.base-textarea {
  color: var(--theme-text);
  background: var(--input-bg);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28);
}

.base-textarea::placeholder {
  color: var(--muted-text);
  opacity: 0.75;
}

.base-textarea:focus {
  border-color: var(--theme-primary);
  box-shadow:
    0 0 0 3px color-mix(in srgb, var(--theme-primary) 18%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.32);
}
</style>
