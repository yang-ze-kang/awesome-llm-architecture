<script setup lang="ts">
import { onMounted } from 'vue'
import { lang, initLang, toggleLang } from './useLang'

onMounted(initLang)
</script>

<template>
  <button
    class="lang-toggle"
    type="button"
    :aria-label="lang === 'zh' ? 'Switch to English' : '切换到中文'"
    :title="lang === 'zh' ? 'Switch to English' : '切换到中文'"
    @click="toggleLang"
  >
    {{ lang === 'zh' ? 'EN' : '中' }}
  </button>
</template>

<style scoped>
.lang-toggle {
  min-width: 2.2em;
  height: 2em;
  padding: 0 0.55em;
  margin-left: 0.25rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}
.lang-toggle:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
</style>
