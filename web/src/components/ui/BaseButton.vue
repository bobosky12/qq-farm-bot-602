<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'ghost' | 'outline' | 'text'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  disabled?: boolean
  block?: boolean
  to?: string
  href?: string
  type?: 'button' | 'submit' | 'reset'
  /** 原生 title：禁用按钮可用它说明原因。 */
  title?: string
}>()

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

const baseClasses = 'base-button inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]'

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'secondary':
      return 'border border-[var(--surface-border-strong)] bg-[var(--surface-1)] text-[var(--theme-text)] shadow-sm hover:-translate-y-0.5 hover:bg-[var(--surface-2)]'
    case 'success':
      return 'bg-green-600 text-white shadow-sm hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-500'
    case 'danger':
      return 'bg-red-600 text-white shadow-sm hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500'
    case 'ghost':
      return 'text-[var(--muted-text)] hover:bg-[var(--surface-2)] hover:text-[var(--theme-text)]'
    case 'outline':
      return 'border border-[var(--surface-border-strong)] bg-transparent text-[var(--theme-text)] hover:-translate-y-0.5 hover:bg-[var(--surface-2)]'
    case 'text':
      return 'bg-transparent p-0 shadow-none hover:underline'
    default:
      return 'text-white shadow-sm hover:-translate-y-0.5 hover:brightness-105'
  }
})

const sizeClasses = computed(() => {
  if (props.variant === 'text')
    return ''
  switch (props.size) {
    case 'sm':
      return 'min-h-8 px-3 py-1.5 text-sm'
    case 'lg':
      return 'min-h-12 px-6 py-3 text-lg'
    default:
      return 'min-h-10 px-4 py-2 text-sm'
  }
})

const classes = computed(() => [baseClasses, variantClasses.value, sizeClasses.value, props.block ? 'w-full' : ''])
const primary = computed(() => !props.variant || props.variant === 'primary')
const buttonStyle = computed(() => primary.value
  ? { background: 'var(--theme-gradient)', boxShadow: '0 10px 24px color-mix(in srgb, var(--theme-primary) 22%, transparent)' }
  : props.variant === 'text' ? { color: 'var(--theme-primary)' } : {})

function handleClick(event: MouseEvent) {
  if (props.disabled || props.loading) {
    event.preventDefault()
    return
  }
  emit('click', event)
}

function handleRouterClick(event: MouseEvent, navigate: (event?: MouseEvent) => void) {
  if (props.disabled || props.loading) {
    event.preventDefault()
    return
  }
  emit('click', event)
  navigate(event)
}
</script>

<template>
  <component
    :is="href ? 'a' : 'button'"
    v-if="!to"
    v-bind="$attrs"
    :href="href"
    :type="href ? undefined : (type || 'button')"
    :disabled="href ? undefined : (disabled || loading)"
    :aria-disabled="href && (disabled || loading) ? true : undefined"
    :tabindex="href && (disabled || loading) ? -1 : undefined"
    :title="title"
    :class="classes"
    :style="buttonStyle"
    @click="handleClick"
  >
    <span v-if="loading" class="i-svg-spinners-ring-resize animate-spin" aria-hidden="true" />
    <slot name="icon" />
    <slot />
  </component>
  <RouterLink v-else v-slot="{ href: routerHref, navigate }" :to="to" custom>
    <a
      v-bind="$attrs"
      :href="routerHref"
      :aria-disabled="disabled || loading ? true : undefined"
      :tabindex="disabled || loading ? -1 : undefined"
      :title="title"
      :class="classes"
      :style="buttonStyle"
      @click="handleRouterClick($event, navigate)"
    >
      <span v-if="loading" class="i-svg-spinners-ring-resize animate-spin" aria-hidden="true" />
      <slot name="icon" />
      <slot />
    </a>
  </RouterLink>
</template>
