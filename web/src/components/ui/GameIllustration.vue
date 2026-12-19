<script setup lang="ts">
import { computed } from 'vue'

/**
 * 游戏化插画：把 assets/illustrations 下的 SVG 内联进来，
 * 这样 currentColor 与 --scene-* 变量才能跟着八套主题换色（<img> 做不到）。
 *
 * 约定：SVG 里禁止出现 id（内联多份会撞名），只用 CSS 变量着色。
 */
const props = withDefaults(defineProps<{
  name: string
  size?: number | string
  /** 传了才当有意义的图片播报；否则按装饰处理。 */
  label?: string
}>(), { size: 120 })

const sources = import.meta.glob('../../assets/illustrations/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const source = computed(() => {
  const path = Object.keys(sources).find(key => key.endsWith(`/${props.name}.svg`))
  return path ? sources[path] : ''
})
const box = computed(() => (typeof props.size === 'number' ? `${props.size}px` : props.size))
</script>

<template>
  <span
    v-if="source"
    class="game-illustration"
    :style="{ width: box }"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : true"
    v-html="source"
  />
</template>

<style scoped>
.game-illustration {
  display: inline-block;
  color: var(--theme-primary);
  line-height: 0;
}

.game-illustration :deep(svg) {
  display: block;
  width: 100%;
  height: auto;
}
</style>
