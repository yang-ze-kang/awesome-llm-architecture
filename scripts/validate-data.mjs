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

const ajv = new Ajv({ allErrors: true })
const validate = ajv.compile(schema)

let failed = 0
for (const f of fs.readdirSync(modelsDir).filter((x) => x.endsWith('.json'))) {
  const data = JSON.parse(fs.readFileSync(path.join(modelsDir, f), 'utf-8'))
  if (!validate(data)) {
    failed++
    console.error(`✗ ${f}`)
    for (const e of validate.errors) console.error(`  ${e.instancePath} ${e.message}`)
  } else {
    console.log(`✓ ${f} (${data.versions.length} versions)`)
  }
}

if (failed) {
  console.error(`\n${failed} file(s) failed validation.`)
  process.exit(1)
}
console.log('\nAll data files valid.')
