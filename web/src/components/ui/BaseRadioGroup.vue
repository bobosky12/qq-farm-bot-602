<script lang="ts">
import type { Ref } from 'vue'

export interface BaseRadioContext {
  model: Ref<string | number | undefined>
  name: Ref<string | undefined>
  disabled: Ref<boolean | undefined>
}
</script>

<script setup lang="ts">
import { provide, toRef } from 'vue'

const props = defineProps<{ name?: string, disabled?: boolean }>()
const model = defineModel<string | number>()

provide<BaseRadioContext>('base-radio', {
  model,
  name: toRef(props, 'name'),
  disabled: toRef(props, 'disabled'),
})
</script>

<template>
  <div class="base-radio-group" role="radiogroup">
    <slot />
  </div>
</template>

<style scoped>
.base-radio-group {
  display: contents;
}
</style>
