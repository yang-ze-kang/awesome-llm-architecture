<script setup lang="ts">
import { computed } from 'vue'
import { data as vendors } from '../models.data'

const props = defineProps<{ vendor: string }>()

const entry = computed(() => vendors.find((v) => v.slug === props.vendor))
</script>

<template>
  <div v-if="entry" class="arch-table-wrap">
    <table class="arch-table">
      <thead>
        <tr>
          <th>版本 / Version</th>
          <th>参数量 (总/激活)</th>
          <th>类型</th>
          <th>Attention</th>
          <th>Tokenizer</th>
          <th>FFN</th>
          <th>MoE</th>
          <th>Context</th>
          <th>位置编码</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="ver in entry.versions" :key="ver.name">
          <td>
            <strong>{{ ver.name }}</strong>
            <div v-if="ver.released" class="released">{{ ver.released }}</div>
          </td>
          <td>
            <span v-if="ver.params?.total">{{ ver.params.total }}</span>
            <span v-if="ver.params?.active"> / {{ ver.params.active }}</span>
            <span v-if="!ver.params?.total">—</span>
          </td>
          <td>{{ ver.architecture.type || '—' }}</td>
          <td>{{ ver.architecture.attention || '—' }}</td>
          <td>{{ ver.architecture.tokenizer || '—' }}</td>
          <td>{{ ver.architecture.ffn || '—' }}</td>
          <td>{{ ver.architecture.moe || '—' }}</td>
          <td>{{ ver.architecture.context || '—' }}</td>
          <td>{{ ver.architecture.posEmbed || '—' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p v-else>未找到厂商数据：{{ vendor }}</p>
</template>

<style scoped>
.arch-table-wrap {
  overflow-x: auto;
  margin: 1rem 0;
}
.arch-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}
.arch-table th,
.arch-table td {
  border: 1px solid var(--vp-c-divider);
  padding: 6px 10px;
  text-align: left;
  vertical-align: top;
}
.arch-table th {
  background: var(--vp-c-bg-soft);
  white-space: nowrap;
}
.released {
  font-size: 0.75rem;
  color: var(--vp-c-text-2);
}
</style>
