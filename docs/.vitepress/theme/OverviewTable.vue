<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { withBase } from 'vitepress'
import { data as vendors } from '../models.data'
import { lang, initLang } from './useLang'

onMounted(initLang)

const opennessLabel = computed<Record<string, string>>(() =>
  lang.value === 'en'
    ? { open: 'Open', closed: 'Closed', partial: 'Partial' }
    : { open: '开源', closed: '闭源', partial: '部分开源' },
)

const h = computed(() =>
  lang.value === 'en'
    ? { vendor: 'Vendor', latest: 'Latest version', params: 'Params', type: 'Type', attn: 'Attention', open: 'Openness' }
    : { vendor: '厂商 / Vendor', latest: '最新代表版本', params: '参数量', type: '类型', attn: 'Attention', open: '开源' },
)

// One row per latest version of each vendor for the home overview.
const rows = computed(() =>
  vendors.map((v) => {
    const latest = v.versions[v.versions.length - 1]
    const activeLabel = lang.value === 'en' ? 'active' : '激活'
    return {
      slug: v.slug,
      vendor: v.vendor,
      vendorZh: v.vendorZh,
      openness: v.openness,
      latestName: latest?.name ?? '—',
      params: latest?.params?.total
        ? latest.params.total + (latest.params.active ? ` (${activeLabel} ${latest.params.active})` : '')
        : '—',
      type: latest?.architecture?.type ?? '—',
      attention: latest?.architecture?.attention ?? '—',
    }
  }),
)
</script>

<template>
  <div class="overview-wrap">
    <table class="overview-table">
      <thead>
        <tr>
          <th>{{ h.vendor }}</th>
          <th>{{ h.latest }}</th>
          <th>{{ h.params }}</th>
          <th>{{ h.type }}</th>
          <th>{{ h.attn }}</th>
          <th>{{ h.open }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in rows" :key="r.slug">
          <td><a :href="withBase(`/models/${r.slug}`)">{{ r.vendor }} <span class="zh">{{ r.vendorZh }}</span></a></td>
          <td>{{ r.latestName }}</td>
          <td>{{ r.params }}</td>
          <td>{{ r.type }}</td>
          <td>{{ r.attention }}</td>
          <td>
            <span class="badge" :class="`badge-${r.openness}`">{{ opennessLabel[r.openness] }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.overview-wrap {
  overflow-x: auto;
  margin: 1.5rem 0;
}
.overview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}
.overview-table th,
.overview-table td {
  border: 1px solid var(--vp-c-divider);
  padding: 8px 12px;
  text-align: left;
}
.overview-table th {
  background: var(--vp-c-bg-soft);
  white-space: nowrap;
}
.zh {
  color: var(--vp-c-text-2);
  font-size: 0.85em;
}
.badge {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 10px;
  font-size: 0.78rem;
  white-space: nowrap;
}
.badge-open {
  background: color-mix(in srgb, var(--vp-c-brand-1) 18%, transparent);
  color: var(--vp-c-brand-1);
}
.badge-closed {
  background: color-mix(in srgb, var(--vp-c-danger-1, #e5484d) 18%, transparent);
  color: var(--vp-c-danger-1, #e5484d);
}
.badge-partial {
  background: color-mix(in srgb, var(--vp-c-warning-1, #f5a623) 20%, transparent);
  color: var(--vp-c-warning-1, #b7791f);
}
</style>
