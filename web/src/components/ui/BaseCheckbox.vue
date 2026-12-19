<script setup lang="ts" generic="T extends string | number = string | number">
import type { BaseCheckboxGroupContext } from '@/components/ui/BaseCheckboxGroup.vue'
import { computed, inject } from 'vue'

/**
 * 复选框：单独使用时是布尔模型；放进 BaseCheckboxGroup 时按 value 增删组成员。
 * 不再依赖 naive-ui，颜色与描边全部走设计令牌。
 */
const props = defineProps<{
  /** 组内成员的值。 */
  value?: T
  disabled?: boolean
  label?: string
  indeterminate?: boolean
}>()

const model = defineModel<boolean>()
const group = inject<BaseCheckboxGroupContext<T> | null>('base-checkbox-group', null)
const checked = computed(() => (group
  ? (group.model.value ?? []).includes(props.value as T)
  : model.value === true))

function toggle(event: Event) {
  if (props.disabled)
    return
  const target = event.target as HTMLInputElement
  if (group)
    group.toggle(props.value as T, target.checked)
  else
    model.value = target.checked
}
</script>

<template>
  <label class="base-checkbox" :class="{ 'is-disabled': disabled }">
    <input
      type="checkbox"
      class="base-checkbox__input"
      :checked="checked"
      :disabled="disabled"
      :indeterminate="indeterminate"
      @change="toggle"
    >
    <span class="base-checkbox__box" aria-hidden="true"><span class="i-carbon-checkmark" /></span>
    <span class="base-checkbox__label"><slot>{{ label }}</slot></span>
  </label>
</template>

<style scoped>
.base-checkbox {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--theme-text);
  font-size: 13px;
  cursor: pointer;
}

.base-checkbox.is-disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.base-checkbox__input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.base-checkbox__box {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: 18px;
  height: 18px;
  border: var(--game-stroke-width) solid var(--game-stroke);
  border-radius: 6px;
  color: transparent;
  background: var(--input-bg);
  font-size: 14px;
  transition:
    background 120ms,
    color 120ms;
}

.base-checkbox__input:checked + .base-checkbox__box {
  color: var(--theme-on-primary);
  background: var(--theme-primary);
}

.base-checkbox__input:indeterminate + .base-checkbox__box {
  background: var(--surface-3);
}

.base-checkbox__input:focus-visible + .base-checkbox__box {
  outline: 2px solid var(--theme-primary);
  outline-offset: 2px;
}

.base-checkbox__label {
  min-width: 0;
}
</style>
