<script setup lang="ts">
import { computed } from 'vue'
import { data as vendors } from '../models.data'

const props = defineProps<{ vendor: string }>()

const entry = computed(() => vendors.find((v) => v.slug === props.vendor))
</script>

<template>
  <div v-if="entry" class="timeline">
    <div v-for="ver in entry.versions" :key="ver.name" class="timeline-item">
      <div class="timeline-marker"></div>
      <div class="timeline-content">
        <div class="timeline-head">
          <span class="ver-name">{{ ver.name }}</span>
          <span v-if="ver.released" class="ver-date">{{ ver.released }}</span>
          <span v-if="ver.params?.total" class="ver-params">
            {{ ver.params.total }}<template v-if="ver.params.active"> (激活 {{ ver.params.active }})</template>
          </span>
        </div>
        <p v-if="ver.architecture?.type || ver.architecture?.attention" class="ver-arch">
          <strong>架构:</strong>
          <span v-if="ver.architecture.type">{{ ver.architecture.type }}</span>
          <span v-if="ver.architecture.attention"> · {{ ver.architecture.attention }}</span>
          <span v-if="ver.architecture.context"> · {{ ver.architecture.context }} context</span>
        </p>
        <p v-if="ver.training" class="ver-line"><strong>训练:</strong> {{ ver.training }}</p>
        <p v-if="ver.capabilities" class="ver-line"><strong>能力进化:</strong> {{ ver.capabilities }}</p>
        <p v-if="ver.architecture?.notes" class="ver-line ver-notes">{{ ver.architecture.notes }}</p>
        <p v-if="ver.sources?.length" class="ver-sources">
          来源:
          <template v-for="(src, i) in ver.sources" :key="src">
            <a :href="src" target="_blank" rel="noopener">[{{ i + 1 }}]</a>
          </template>
        </p>
      </div>
    </div>
  </div>
  <p v-else>未找到厂商数据：{{ vendor }}</p>
</template>

<style scoped>
.timeline {
  position: relative;
  margin: 1.5rem 0;
  padding-left: 1.5rem;
  border-left: 2px solid var(--vp-c-divider);
}
.timeline-item {
  position: relative;
  margin-bottom: 1.75rem;
}
.timeline-marker {
  position: absolute;
  left: calc(-1.5rem - 6px);
  top: 6px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  border: 2px solid var(--vp-c-bg);
}
.timeline-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem;
  margin-bottom: 0.35rem;
}
.ver-name {
  font-weight: 700;
  font-size: 1.05rem;
}
.ver-date {
  font-size: 0.8rem;
  color: var(--vp-c-text-2);
}
.ver-params {
  font-size: 0.8rem;
  background: var(--vp-c-bg-soft);
  padding: 1px 8px;
  border-radius: 10px;
}
.ver-line,
.ver-arch {
  margin: 0.25rem 0;
  font-size: 0.9rem;
  line-height: 1.55;
}
.ver-notes {
  color: var(--vp-c-text-2);
}
.ver-sources {
  margin: 0.35rem 0 0;
  font-size: 0.8rem;
  color: var(--vp-c-text-2);
}
.ver-sources a {
  margin-right: 0.35rem;
}
</style>
