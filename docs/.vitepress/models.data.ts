import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// VitePress data loader: reads every data/models/*.json at build time and
// exposes it to the site (home overview table + per-vendor pages). A plain
// loader (default export with load() + watch) — NOT createContentLoader,
// which would inject markdown-page objects lacking our fields.

const here = path.dirname(fileURLToPath(import.meta.url))
const modelsDir = path.resolve(here, '../../data/models')

export interface ArchInfo {
  type?: string
  attention?: string
  tokenizer?: string
  ffn?: string
  moe?: string
  layers?: string
  context?: string
  posEmbed?: string
  norm?: string
  notes?: string
  notesEn?: string
}

export interface Version {
  name: string
  released?: string
  params?: { total?: string; active?: string }
  architecture: ArchInfo
  training?: string
  trainingEn?: string
  capabilities?: string
  capabilitiesEn?: string
  sources?: string[]
}

export interface VendorData {
  vendor: string
  vendorZh: string
  org: string
  openness: 'open' | 'closed' | 'partial'
  homepage?: string
  summary?: string
  summaryEn?: string
  lastReviewed?: string
  versions: Version[]
  slug: string
}

declare const data: VendorData[]
export { data }

export default {
  watch: [path.join(modelsDir, '*.json')],
  load(): VendorData[] {
    const files = fs
      .readdirSync(modelsDir)
      .filter((f) => f.endsWith('.json'))
      .sort()
    return files.map((f) => {
      const raw = JSON.parse(fs.readFileSync(path.join(modelsDir, f), 'utf-8'))
      return { ...raw, slug: f.replace(/\.json$/, '') } as VendorData
    })
  },
}
