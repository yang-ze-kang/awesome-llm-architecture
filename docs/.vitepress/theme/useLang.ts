import { ref, watch } from 'vue'

// Shared UI language state for the data-driven components (tables/timeline).
// 'zh' shows the Chinese fields, 'en' prefers the *En parallel fields and
// falls back to Chinese when a translation is missing. Persisted to
// localStorage so the choice survives navigation and reloads. SSR-safe:
// the ref defaults to 'zh' on the server and hydrates from storage on mount.
export type Lang = 'zh' | 'en'

const STORAGE_KEY = 'llm-arch-lang'

export const lang = ref<Lang>('zh')

let initialized = false

export function initLang(): void {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (saved === 'en' || saved === 'zh') lang.value = saved
  watch(lang, (v) => window.localStorage.setItem(STORAGE_KEY, v))
}

export function toggleLang(): void {
  lang.value = lang.value === 'zh' ? 'en' : 'zh'
}

// Pick the English field when in en mode and it exists, else the Chinese one.
export function pick(zh: string | undefined, en: string | undefined): string {
  if (lang.value === 'en') return en || zh || ''
  return zh || ''
}
