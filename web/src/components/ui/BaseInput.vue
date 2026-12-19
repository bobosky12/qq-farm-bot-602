<script setup lang="ts">
import { computed, ref, useAttrs, useId } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  type?: string
  placeholder?: string
  label?: string
  disabled?: boolean
  clearable?: boolean
  min?: string | number
  max?: string | number
  step?: string | number
  /** 数字输入的小数位；给了就按它四舍五入。 */
  precision?: number
  /** 配合 maxlength 显示字数。 */
  showCount?: boolean
}>()

const emit = defineEmits<{
  (e: 'clear'): void
}>()

const attrs = useAttrs()
const [model, modelModifiers] = defineModel<string | number>()
const generatedId = useId()
const inputId = computed(() => String(attrs.id || generatedId))
const showPassword = ref(false)
const inputType = computed(() => props.type === 'password' && showPassword.value ? 'text' : (props.type || 'text'))

function updateModel(event: Event) {
  const raw = (event.target as HTMLInputElement).value
  let value: string | number = (props.type === 'number' || modelModifiers.number) && raw !== '' ? Number(raw) : raw
  if (props.precision !== undefined && typeof value === 'number' && Number.isFinite(value))
    value = Number(value.toFixed(props.precision))
  model.value = value
}

function clear() {
  model.value = ''
  emit('clear')
}
</script>

<template>
  <div class="base-field">
    <label v-if="label" :for="inputId" class="base-field__label">
      {{ label }}
    </label>
    <div class="relative">
      <span v-if="$slots.prefix" class="base-input__affix base-input__affix--prefix">
        <slot name="prefix" />
      </span>
      <input
        v-bind="attrs"
        :id="inputId"
        :value="model"
        :type="inputType"
        :placeholder="placeholder"
        :disabled="disabled"
        :min="min"
        :max="max"
        :step="step"
        class="base-input w-full border border-[var(--surface-border-strong)] rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60"
        :class="{ 'pr-10': type === 'password' || (clearable && model), 'pr-14': $slots.suffix, 'pl-9': $slots.prefix }"
        @input="updateModel"
      >
      <span v-if="$slots.suffix" class="base-input__affix base-input__affix--suffix">
        <slot name="suffix" />
      </span>
      <button
        v-if="type === 'password'"
        type="button"
        class="absolute right-3 top-1/2 text-[var(--muted-text)] -translate-y-1/2 hover:text-[var(--theme-text)]"
        :aria-label="showPassword ? '隐藏密码' : '显示密码'"
        @click="showPassword = !showPassword"
      >
        <span v-if="showPassword" class="i-carbon-view-off" />
        <span v-else class="i-carbon-view" />
      </button>
      <button
        v-else-if="clearable && model"
        type="button"
        class="absolute right-3 top-1/2 text-[var(--muted-text)] -translate-y-1/2 hover:text-[var(--theme-text)]"
        aria-label="清空输入"
        @click="clear"
      >
        <span class="i-carbon-close" />
      </button>
    </div>
    <span v-if="showCount && attrs.maxlength" class="base-input__count">{{ String(model ?? '').length }}/{{ attrs.maxlength }}</span>
  </div>
</template>

<style scoped>
.base-input::-ms-reveal,
.base-input::-ms-clear {
  display: none;
}

.base-input {
  color: var(--theme-text);
  background: var(--input-bg);
  border: var(--game-stroke-width) solid var(--game-stroke);
  border-radius: var(--ui-radius-control);
  box-shadow: inset 0 2px 0 color-mix(in srgb, var(--theme-text) 8%, transparent);
}

.base-input::placeholder {
  color: var(--muted-text);
  opacity: 0.75;
}

.base-input:focus {
  border-color: var(--theme-primary);
  box-shadow:
    0 0 0 4px color-mix(in srgb, var(--theme-primary) 20%, transparent),
    inset 0 2px 0 color-mix(in srgb, var(--theme-text) 6%, transparent);
}

.base-input__affix {
  position: absolute;
  top: 50%;
  display: inline-flex;
  align-items: center;
  color: var(--muted-text);
  transform: translateY(-50%);
}

.base-input__affix--prefix {
  left: 10px;
}

.base-input__affix--suffix {
  right: 10px;
}

.base-input__count {
  align-self: flex-end;
  color: var(--muted-text);
  font-size: 11px;
}
</style>
