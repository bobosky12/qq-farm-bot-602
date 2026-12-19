<script setup lang="ts">
import type { BaseRadioContext } from '@/components/ui/BaseRadioGroup.vue'
import { computed, inject } from 'vue'

const props = defineProps<{ value: string | number, disabled?: boolean }>()

const group = inject<BaseRadioContext | null>('base-radio', null)
const checked = computed(() => group?.model.value === props.value)
const isDisabled = computed(() => Boolean(props.disabled || group?.disabled.value))
</script>

<template>
  <label class="base-radio" :class="{ 'is-disabled': isDisabled }">
    <input
      type="radio"
      class="base-radio__input"
      :name="group?.name.value"
      :value="value"
      :checked="checked"
      :disabled="isDisabled"
      @change="group && (group.model.value = value)"
    >
    <span class="base-radio__dot" aria-hidden="true" />
    <span class="base-radio__label"><slot /></span>
  </label>
</template>

<style scoped>
.base-radio {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--theme-text);
  font-size: 13px;
  cursor: pointer;
}

.base-radio.is-disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.base-radio__input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.base-radio__dot {
  flex: none;
  width: 18px;
  height: 18px;
  border: var(--game-stroke-width) solid var(--game-stroke);
  border-radius: 999px;
  background: var(--input-bg);
  box-shadow: inset 0 0 0 4px var(--input-bg);
  transition: background 120ms;
}

.base-radio__input:checked + .base-radio__dot {
  background: var(--theme-primary);
}

.base-radio__input:focus-visible + .base-radio__dot {
  outline: 2px solid var(--theme-primary);
  outline-offset: 2px;
}

.base-radio__label {
  min-width: 0;
}
</style>
