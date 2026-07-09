<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { data as vendors } from '../models.data'
import { lang, initLang } from './useLang'

const props = defineProps<{ vendor: string }>()

onMounted(initLang)

const entry = computed(() => vendors.find((v) => v.slug === props.vendor))

const h = computed(() =>
  lang.value === 'en'
    ? { ver: 'Version', params: 'Params (total / active)', type: 'Type', attn: 'Attention', tok: 'Tokenizer', ffn: 'FFN', moe: 'MoE', layers: 'Layers', ctx: 'Context', pos: 'Pos. Embed', norm: 'Norm', notFound: 'No data for vendor: ' }
    : { ver: '版本 / Version', params: '参数量 (总/激活)', type: '类型', attn: 'Attention', tok: 'Tokenizer', ffn: 'FFN', moe: 'MoE', layers: '层数', ctx: 'Context', pos: '位置编码', norm: '归一化', notFound: '未找到厂商数据：' },
)
</script>

<template>
  <div v-if="entry" class="arch-table-wrap">
    <table class="arch-table">
      <thead>
        <tr>
          <th>{{ h.ver }}</th>
          <th>{{ h.params }}</th>
          <th>{{ h.type }}</th>
          <th>{{ h.attn }}</th>
          <th>{{ h.tok }}</th>
          <th>{{ h.ffn }}</th>
          <th>{{ h.moe }}</th>
          <th>{{ h.layers }}</th>
          <th>{{ h.ctx }}</th>
          <th>{{ h.pos }}</th>
          <th>{{ h.norm }}</th>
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
          <td>{{ ver.architecture.layers || '—' }}</td>
          <td>{{ ver.architecture.context || '—' }}</td>
          <td>{{ ver.architecture.posEmbed || '—' }}</td>
          <td>{{ ver.architecture.norm || '—' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p v-else>{{ h.notFound }}{{ vendor }}</p>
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
