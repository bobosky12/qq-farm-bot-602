<script setup lang="ts">
const props = defineProps<{
  label?: string
  disabled?: boolean
}>()

const model = defineModel<boolean>()

function toggleFromLabel() {
  if (!props.disabled)
    model.value = !model.value
}
</script>

<template>
  <div class="base-switch" :class="{ 'is-disabled': disabled }">
    <label class="relative inline-flex cursor-pointer items-center">
      <input v-model="model" type="checkbox" class="peer sr-only" :disabled="disabled">
      <span class="base-switch-rail h-6 w-11 rounded-full bg-[var(--surface-3)] after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-[var(--game-stroke)] after:rounded-full after:bg-[var(--surface-1)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--theme-primary)] after:transition-all after:content-[''] peer-checked:after:translate-x-full" />
    </label>
    <button
      v-if="label"
      type="button"
      class="base-switch__label"
      :disabled="disabled"
      @click="toggleFromLabel"
    >
      {{ label }}
    </button>
  </div>
</template>

<style scoped>
.base-switch-rail {
  position: relative;
  border: var(--game-stroke-width) solid var(--game-stroke);
  transition:
    background 0.18s,
    box-shadow 0.18s;
}

.peer:checked + .base-switch-rail {
  background: var(--theme-gradient);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--theme-primary) 14%, transparent);
}

.is-disabled {
  opacity: 0.55;
}
</style>
