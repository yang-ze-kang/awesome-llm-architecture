// Validate every data/models/*.json against data/schema.json.
// Run with: npm run validate
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv from 'ajv'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const schema = JSON.parse(fs.readFileSync(path.join(root, 'data/schema.json'), 'utf-8'))
const modelsDir = path.join(root, 'data/models')
const modelPagesDir = path.join(root, 'docs/models')
const configPath = path.join(root, 'docs/.vitepress/config.mts')
const modelGuidesPath = path.join(root, 'docs/.vitepress/theme/model-guides.ts')

const ajv = new Ajv({ allErrors: true })
const validate = ajv.compile(schema)

let failed = 0
const slugs = new Set()

function report(file, message) {
  failed++
  console.error(`✗ ${file}: ${message}`)
}

function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
}

function isHttpUrl(value) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

const modelFiles = fs.readdirSync(modelsDir).filter((x) => x.endsWith('.json')).sort()
for (const f of modelFiles) {
  const issuesBeforeFile = failed
  const slug = f.replace(/\.json$/, '')
  slugs.add(slug)
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    report(f, '文件名只能包含小写字母、数字和单个连字符')
  }
  let data
  try {
    data = JSON.parse(fs.readFileSync(path.join(modelsDir, f), 'utf-8'))
  } catch (error) {
    report(f, `JSON 解析失败 (${error.message})`)
    continue
  }

  if (!validate(data)) {
    console.error(`✗ ${f}`)
    for (const e of validate.errors) console.error(`  ${e.instancePath} ${e.message}`)
    failed++
    continue
  }

  if (!isCalendarDate(data.lastReviewed)) report(f, `lastReviewed 不是有效日期: ${data.lastReviewed}`)
  if (data.homepage && !isHttpUrl(data.homepage)) report(f, `homepage 不是有效的 HTTP(S) URL: ${data.homepage}`)

  const versionNames = new Set()
  for (const [index, version] of data.versions.entries()) {
    if (versionNames.has(version.name)) report(f, `版本名重复: ${version.name}`)
    versionNames.add(version.name)
    for (const source of version.sources ?? []) {
      if (!isHttpUrl(source)) report(f, `versions[${index}] 的来源 URL 无效: ${source}`)
    }
  }

  const pagePath = path.join(modelPagesDir, `${slug}.md`)
  if (!fs.existsSync(pagePath)) {
    report(f, `缺少详情页 docs/models/${slug}.md`)
  } else {
    const page = fs.readFileSync(pagePath, 'utf-8')
    for (const component of ['ArchitectureDiagram', 'EvolutionMap', 'VersionTimeline', 'ArchTable']) {
      const usage = new RegExp(`<${component}\\s+vendor=["']${slug}["']\\s*/>`)
      if (!usage.test(page)) report(f, `详情页未以 vendor="${slug}" 使用 ${component}`)
    }
  }

  if (failed === issuesBeforeFile) console.log(`✓ ${f} (${data.versions.length} versions)`)
}

for (const page of fs.readdirSync(modelPagesDir).filter((x) => x.endsWith('.md'))) {
  const slug = page.replace(/\.md$/, '')
  if (!slugs.has(slug)) report(page, `缺少对应数据 data/models/${slug}.json`)
}

const config = fs.readFileSync(configPath, 'utf-8')
const vendorSidebar = config.match(/const vendorSidebar = \[([\s\S]*?)\n\]/)?.[1] ?? ''
const sidebarLinks = [...vendorSidebar.matchAll(/link:\s*['"]\/models\/([^'"]+)['"]/g)].map((match) => match[1])
const sidebarSlugs = new Set(sidebarLinks)
if (sidebarLinks.length !== sidebarSlugs.size) report('config.mts', '侧边栏包含重复的模型链接')
for (const slug of slugs) {
  if (!sidebarSlugs.has(slug)) report('config.mts', `侧边栏缺少 /models/${slug}`)
}
for (const slug of sidebarSlugs) {
  if (!slugs.has(slug)) report('config.mts', `侧边栏 /models/${slug} 没有对应数据`)
}

const modelGuides = fs.readFileSync(modelGuidesPath, 'utf-8')
const guideSlugs = new Set(
  [...modelGuides.matchAll(/^  ([a-z0-9]+(?:-[a-z0-9]+)*): \{$/gm)].map((match) => match[1]),
)
for (const slug of slugs) {
  if (!guideSlugs.has(slug)) report('model-guides.ts', `缺少 ${slug} 的架构导读配置`)
}
for (const slug of guideSlugs) {
  if (!slugs.has(slug)) report('model-guides.ts', `${slug} 没有对应模型数据`)
}

if (failed) {
  console.error(`\n${failed} validation issue(s) found.`)
  process.exit(1)
}
console.log('\nAll model data and page mappings are valid.')
