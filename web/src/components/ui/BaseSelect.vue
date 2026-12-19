<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, useAttrs, useId } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  label?: string
  options?: { label: string, value: string | number, disabled?: boolean }[]
  disabled?: boolean
  placeholder?: string
  clearable?: boolean
  filterable?: boolean
}>()

const emit = defineEmits<{
  (e: 'change', value: string | number): void
  (e: 'clear'): void
}>()

const attrs = useAttrs()
const model = defineModel<string | number>()
const listboxId = useId()
const containerRef = ref<HTMLElement | null>(null)
const searchRef = ref<HTMLInputElement | null>(null)
const isOpen = ref(false)
const search = ref('')

const selected = computed(() => props.options?.find(option => option.value === model.value))
const selectedLabel = computed(() => selected.value?.label || props.placeholder || '请选择')
const visibleOptions = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  if (!props.filterable || !keyword)
    return props.options || []
  return (props.options || []).filter(option => option.label.toLowerCase().includes(keyword))
})

async function toggleDropdown() {
  if (props.disabled)
    return
  isOpen.value = !isOpen.value
  if (!isOpen.value) {
    search.value = ''
    return
  }
  await nextTick()
  searchRef.value?.focus()
}

function closeDropdown() {
  isOpen.value = false
  search.value = ''
}

function selectOption(value: string | number) {
  model.value = value
  closeDropdown()
  emit('change', value)
}

function clearValue(event: MouseEvent) {
  event.stopPropagation()
  model.value = ''
  emit('clear')
}

function onDocumentClick(event: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(event.target as Node))
    closeDropdown()
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onUnmounted(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
  <div ref="containerRef" class="base-field" v-bind="attrs">
    <label v-if="label" class="base-field__label">
      {{ label }}
    </label>
    <div class="relative">
      <div
        class="base-select-trigger w-full flex cursor-pointer items-center justify-between gap-2 border border-[var(--surface-border-strong)] rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200"
        :class="{ 'is-open': isOpen, 'cursor-not-allowed opacity-60': disabled }"
        role="button"
        tabindex="0"
        aria-haspopup="listbox"
        :aria-expanded="isOpen"
        :aria-controls="listboxId"
        :aria-disabled="disabled || undefined"
        @click="toggleDropdown"
        @keydown.enter.prevent="toggleDropdown"
        @keydown.space.prevent="toggleDropdown"
        @keydown.esc.prevent="closeDropdown"
      >
        <span class="truncate" :class="{ 'text-[var(--muted-text)]': !selected }">{{ selectedLabel }}</span>
        <span class="flex shrink-0 items-center gap-1">
          <button
            v-if="clearable && model !== undefined && model !== null && model !== ''"
            type="button"
            class="rounded p-0.5 text-[var(--muted-text)] hover:text-[var(--theme-text)]"
            aria-label="清空选择"
            @click="clearValue"
          >
            <span class="i-carbon-close" />
          </button>
          <span class="i-carbon-chevron-down text-lg text-[var(--muted-text)] transition-transform duration-200" :class="{ 'rotate-180': isOpen }" />
        </span>
      </div>

      <Transition
        enter-active-class="transition duration-100 ease-out"
        enter-from-class="transform scale-95 opacity-0"
        enter-to-class="transform scale-100 opacity-100"
        leave-active-class="transition duration-75 ease-in"
        leave-from-class="transform scale-100 opacity-100"
        leave-to-class="transform scale-95 opacity-0"
      >
        <div
          v-if="isOpen"
          :id="listboxId"
          role="listbox"
          class="glass-panel absolute left-0 right-0 z-50 mt-1 max-h-60 overflow-auto rounded-lg py-1"
        >
          <div v-if="filterable" class="px-2 pb-1">
            <input
              ref="searchRef"
              v-model="search"
              type="search"
              class="base-input w-full border border-[var(--surface-border-strong)] rounded-lg px-2.5 py-1.5 text-sm outline-none"
              placeholder="搜索选项"
              aria-label="搜索选项"
              @keydown.esc.stop.prevent="closeDropdown"
            >
          </div>
          <template v-if="visibleOptions.length">
            <div
              v-for="option in visibleOptions"
              :key="option.value"
              role="option"
              :aria-selected="model === option.value"
              :aria-disabled="option.disabled || undefined"
              class="cursor-pointer px-3 py-2 text-sm transition-colors hover:bg-[var(--surface-2)]"
              :class="{
                'is-selected': model === option.value,
                'cursor-not-allowed opacity-50 hover:bg-transparent': option.disabled,
                'text-[var(--theme-text)]': model !== option.value && !option.disabled,
              }"
              @click="!option.disabled && selectOption(option.value)"
            >
              <slot name="option" :option="option" :selected="model === option.value">
                {{ option.label }}
              </slot>
            </div>
          </template>
          <div v-else class="px-3 py-2 text-center text-sm text-[var(--muted-text)]">
            暂无选项
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.base-select-trigger,
.base-input {
  color: var(--theme-text);
  background: var(--input-bg);
  border: var(--game-stroke-width) solid var(--game-stroke);
  border-radius: var(--ui-radius-control);
  box-shadow: inset 0 2px 0 color-mix(in srgb, var(--theme-text) 8%, transparent);
}

.base-select-trigger.is-open,
.base-input:focus {
  border-color: var(--theme-primary);
  box-shadow:
    0 0 0 4px color-mix(in srgb, var(--theme-primary) 20%, transparent),
    inset 0 2px 0 color-mix(in srgb, var(--theme-text) 6%, transparent);
}

.is-selected {
  color: var(--theme-primary);
  background: color-mix(in srgb, var(--theme-primary) 10%, transparent);
}
</style>
