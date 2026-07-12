<script setup lang="ts">
import { computed } from 'vue'
import { modelGuides } from './model-guides'

const props = defineProps<{ vendor: string }>()
const guide = computed(() => modelGuides[props.vendor])
</script>

<template>
  <figure v-if="guide" class="architecture-figure" role="group" :aria-label="`${vendor} 参考架构图`">
    <figcaption>
      <strong>参考架构：</strong>{{ guide.focus }}
      <span class="evidence">证据：{{ guide.evidence }}</span>
    </figcaption>

    <div class="architecture-flow">
      <section class="arch-stage stage-input">
        <span class="stage-index">1</span>
        <h3>输入与表示</h3>
        <p>{{ guide.input }}</p>
        <small>{{ guide.representation }}</small>
      </section>

      <span class="flow-arrow" aria-hidden="true">→</span>

      <section class="arch-stage stage-core">
        <span class="stage-index">2</span>
        <h3>重复的骨干网络层</h3>
        <div class="core-branches">
          <div>
            <b>Attention / 序列混合</b>
            <p>{{ guide.attention }}</p>
          </div>
          <span aria-hidden="true">+</span>
          <div>
            <b>FFN / 专家容量</b>
            <p>{{ guide.ffn }}</p>
          </div>
        </div>
        <small>{{ guide.position }}</small>
      </section>

      <span class="flow-arrow" aria-hidden="true">→</span>

      <section class="arch-stage stage-output">
        <span class="stage-index">3</span>
        <h3>后训练与系统能力</h3>
        <p>{{ guide.training }}</p>
        <small>{{ guide.output }}</small>
      </section>
    </div>

    <p class="architecture-caveat"><strong>阅读边界：</strong>{{ guide.caveat }}</p>
  </figure>
  <p v-else>未找到 {{ vendor }} 的架构导读。</p>
</template>

<style scoped>
.architecture-figure {
  margin: 1.5rem 0 2rem;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
figcaption {
  margin-bottom: 1rem;
  line-height: 1.6;
}
.evidence {
  display: block;
  color: var(--vp-c-text-2);
  font-size: 0.82rem;
}
.architecture-flow {
  display: grid;
  grid-template-columns: minmax(150px, 0.8fr) auto minmax(260px, 1.5fr) auto minmax(170px, 1fr);
  gap: 0.65rem;
  align-items: stretch;
}
.arch-stage {
  position: relative;
  padding: 0.9rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}
.arch-stage h3 {
  margin: 0 0 0.55rem;
  border: 0;
  font-size: 0.95rem;
}
.arch-stage p {
  margin: 0.3rem 0;
  font-size: 0.86rem;
  line-height: 1.5;
}
.arch-stage small {
  display: block;
  margin-top: 0.55rem;
  color: var(--vp-c-text-2);
  line-height: 1.45;
}
.stage-index {
  position: absolute;
  top: -0.55rem;
  right: 0.65rem;
  display: grid;
  place-items: center;
  width: 1.35rem;
  height: 1.35rem;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
  font-size: 0.72rem;
  font-weight: 700;
}
.core-branches {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 0.55rem;
  align-items: center;
}
.core-branches > div {
  height: 100%;
  padding: 0.65rem;
  border-radius: 8px;
  background: color-mix(in srgb, var(--vp-c-brand-1) 9%, var(--vp-c-bg));
}
.core-branches b {
  font-size: 0.8rem;
}
.flow-arrow {
  align-self: center;
  color: var(--vp-c-brand-1);
  font-size: 1.4rem;
  font-weight: 700;
}
.architecture-caveat {
  margin: 0.9rem 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.83rem;
  line-height: 1.5;
}
@media (max-width: 900px) {
  .architecture-flow {
    grid-template-columns: 1fr;
  }
  .flow-arrow {
    justify-self: center;
    transform: rotate(90deg);
  }
}
@media (max-width: 520px) {
  .core-branches {
    grid-template-columns: 1fr;
  }
  .core-branches > span {
    justify-self: center;
  }
}
</style>
