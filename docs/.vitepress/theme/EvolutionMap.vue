<script setup lang="ts">
import { computed } from 'vue'
import { modelGuides } from './model-guides'

const props = defineProps<{ vendor: string }>()
const guide = computed(() => modelGuides[props.vendor])
</script>

<template>
  <figure v-if="guide" class="evolution-figure" role="group" :aria-label="`${vendor} 架构演化路线图`">
    <div class="evolution-track">
      <template v-for="(step, index) in guide.evolution" :key="step.version">
        <section class="evolution-step">
          <span class="step-number">{{ index + 1 }}</span>
          <h3>{{ step.version }}</h3>
          <b>{{ step.change }}</b>
          <p>{{ step.effect }}</p>
        </section>
        <span v-if="index < guide.evolution.length - 1" class="evolution-arrow" aria-hidden="true">→</span>
      </template>
    </div>
  </figure>
  <p v-else>未找到 {{ vendor }} 的演化路线。</p>
</template>

<style scoped>
.evolution-figure {
  margin: 1rem 0 1.75rem;
  overflow-x: auto;
}
.evolution-track {
  display: flex;
  align-items: stretch;
  min-width: max-content;
  padding: 0.65rem 0.25rem 0.5rem;
}
.evolution-step {
  position: relative;
  width: 190px;
  padding: 0.85rem;
  border-top: 3px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg-soft);
}
.evolution-step h3 {
  margin: 0 0 0.5rem;
  border: 0;
  font-size: 0.9rem;
}
.evolution-step b {
  font-size: 0.8rem;
}
.evolution-step p {
  margin: 0.35rem 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.78rem;
  line-height: 1.45;
}
.step-number {
  position: absolute;
  top: -0.75rem;
  right: 0.55rem;
  display: grid;
  place-items: center;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
  font-size: 0.68rem;
  font-weight: 700;
}
.evolution-arrow {
  align-self: center;
  padding: 0 0.45rem;
  color: var(--vp-c-brand-1);
  font-weight: 700;
}
@media (max-width: 640px) {
  .evolution-figure {
    overflow-x: visible;
  }
  .evolution-track {
    display: grid;
    min-width: 0;
  }
  .evolution-step {
    width: auto;
  }
  .evolution-arrow {
    justify-self: center;
    padding: 0.3rem;
    transform: rotate(90deg);
  }
}
</style>
