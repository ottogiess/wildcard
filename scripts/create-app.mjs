#!/usr/bin/env node
/**
 * Scaffold a new Electron application from ./skeleton.
 *
 *   node scripts/create-app.mjs <target-dir> --name "My App" --id com.acme.myapp
 *
 * Copies the skeleton (without node_modules / build output) and rewrites the
 * package name, product name and appId. Then: cd <target-dir> && npm install.
 */
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const skeleton = join(root, 'skeleton')
const EXCLUDED = new Set(['node_modules', 'out', 'release', 'coverage', 'test-results', 'playwright-report'])

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { name: { type: 'string' }, id: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
})

const [target] = positionals
if (!target || values.help) {
  console.log('Usage: node scripts/create-app.mjs <target-dir> [--name "Product Name"] [--id com.company.app]')
  process.exit(target ? 0 : 1)
}

const targetDir = resolve(target)
if (existsSync(targetDir)) {
  console.error(`✖ ${targetDir} already exists`)
  process.exit(1)
}

const pkgName = basename(targetDir).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '')
const productName =
  values.name ?? pkgName.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')
const appId = values.id ?? `com.example.${pkgName.replace(/-/g, '')}`
if (!/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+$/.test(appId)) {
  console.error(`✖ invalid appId "${appId}" (expected reverse-DNS, e.g. com.acme.myapp)`)
  process.exit(1)
}

cpSync(skeleton, targetDir, {
  recursive: true,
  filter: (src) => !relative(skeleton, src).split(/[\\/]/).some((part) => EXCLUDED.has(part)),
})

const edit = (file, fn) => {
  const path = join(targetDir, file)
  writeFileSync(path, fn(readFileSync(path, 'utf8')))
}

edit('package.json', (s) => {
  const pkg = JSON.parse(s)
  Object.assign(pkg, { name: pkgName, productName, version: '0.1.0' })
  return JSON.stringify(pkg, null, 2) + '\n'
})
edit('package-lock.json', (s) => {
  const lock = JSON.parse(s)
  lock.name = pkgName
  lock.version = '0.1.0'
  if (lock.packages?.['']) Object.assign(lock.packages[''], { name: pkgName, version: '0.1.0' })
  return JSON.stringify(lock, null, 2) + '\n'
})
edit('electron-builder.yml', (s) =>
  s
    .replace(/^appId: .*$/m, `appId: ${appId}`)
    .replace(/^productName: .*$/m, `productName: ${productName}`),
)
for (const file of ['src/renderer/index.html', 'tests/e2e/app.spec.ts']) {
  edit(file, (s) => s.replaceAll('Electron Skeleton', productName))
}

console.log(`✔ Created ${productName} (${appId}) in ${targetDir}

Next steps:
  cd ${relative(process.cwd(), targetDir) || '.'}
  npm install
  npm run dev        # run with hot reload
  npm run verify     # lint + typecheck + unit + e2e tests
  npm run dist       # installer for this OS/arch`)
