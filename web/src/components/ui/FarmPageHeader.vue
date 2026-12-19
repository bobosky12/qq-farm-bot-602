<script setup lang="ts">
import GameIllustration from '@/components/ui/GameIllustration.vue'

defineProps<{
  title: string
  description?: string
  icon?: string
  scene?: boolean
  /** 页头插画（assets/illustrations 下的场景名）；给了就渲染成带插画的牌匾。 */
  art?: string
}>()
</script>

<template>
  <header class="farm-page-header" :class="{ 'farm-page-header--scene': scene, 'has-art': !!art }">
    <GameIllustration v-if="art" class="farm-page-header-art" :name="art" />
    <div class="farm-page-header-copy">
      <span v-if="icon" class="farm-page-header-icon" aria-hidden="true"><span :class="icon" /></span>
      <div class="min-w-0">
        <h1>{{ title }}</h1><p v-if="description">
          {{ description }}
        </p>
      </div>
    </div>
    <div v-if="$slots.default" class="farm-page-header-actions">
      <slot />
    </div>
  </header>
</template>

<style scoped>
.farm-page-header {
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 4px;
}
.farm-page-header-copy {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
}
.farm-page-header-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border: 1px solid var(--surface-border);
  border-radius: 12px;
  background: color-mix(in srgb, var(--theme-primary) 9%, var(--surface-1));
  color: var(--theme-primary);
  font-size: 23px;
}
.farm-page-header h1 {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 0;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.farm-page-header p {
  margin-top: 5px;
  font-size: 12px;
  color: var(--muted-text);
  overflow-wrap: anywhere;
}
.farm-page-header-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
@media (max-width: 639px) {
  .farm-page-header {
    gap: 12px;
  }
  .farm-page-header h1 {
    font-size: 21px;
  }
  .farm-page-header-icon {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    font-size: 21px;
  }
  .farm-page-header p {
    font-size: 12px;
    line-height: 1.6;
  }
}
.farm-page-header--scene {
  min-height: 92px;
  padding: 16px 22px;
  border: 1px solid var(--surface-border);
  border-radius: 16px;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--theme-primary) 9%, var(--surface-1)),
    var(--surface-1) 62%
  );
  isolation: isolate;
}

.dark .farm-page-header--scene {
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--theme-primary) 12%, var(--surface-1)),
    var(--surface-1) 62%
  );
}
.farm-page-header--scene p {
  color: var(--muted-text);
}

/* 带插画的牌匾页头：纸面 + 墨线 + 右侧场景插画带 */
.farm-page-header.has-art {
  position: relative;
  overflow: hidden;
  min-height: 104px;
  margin-bottom: 8px;
  padding: 18px 22px;
  border: var(--game-stroke-width) solid var(--game-stroke);
  border-radius: var(--ui-radius-card);
  background: var(--mat-paper);
  box-shadow: var(--game-press-shadow-sm);
  isolation: isolate;
}
.farm-page-header-art {
  position: absolute;
  inset: 0 0 0 auto;
  z-index: -1;
  width: 46%;
  height: 100%;
  opacity: 0.92;
}
.farm-page-header-art :deep(svg) {
  width: 100%;
  height: 100% !important;
}
.farm-page-header.has-art .farm-page-header-copy {
  max-width: 58%;
}
.farm-page-header.has-art h1 {
  font-family: var(--font-display);
}
@media (max-width: 639px) {
  .farm-page-header--scene {
    min-height: 80px;
    padding: 14px 16px;
    border-radius: 16px;
  }
  .farm-page-header--scene .farm-page-header-actions {
    width: 100%;
  }
  .farm-page-header-art {
    width: 62%;
    opacity: 0.5;
  }
  .farm-page-header.has-art .farm-page-header-copy {
    max-width: 100%;
  }
}
</style>
