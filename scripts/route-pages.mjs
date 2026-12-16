#!/usr/bin/env node
/**
 * GitHub Pages deep links: after `vite build`, copies dist/index.html to dist/<route>/index.html for every
 * known route, so they are served with HTTP 200 instead of the 404.html fallback. Routes come from the data:
 * /about, /wcag, /wcag/<sc> (data/wcag/*.json), /components/<id> (data/components/*.json). Unknown paths
 * still get 404.html (copied by the deploy workflow).
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
const DIST = join(ROOT, 'dist')
const index = join(DIST, 'index.html')
if (!existsSync(index)) {
  console.error('dist/index.html not found: run vite build first.')
  process.exit(1)
}

const json = (dir) =>
  readdirSync(join(ROOT, dir))
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(readFileSync(join(ROOT, dir, f), 'utf8')))

const routes = [
  'about',
  'wcag',
  ...json('data/wcag').map((c) => `wcag/${c.sc}`),
  ...json('data/components').map((c) => `components/${c.id}`),
]

for (const r of routes) {
  mkdirSync(join(DIST, r), { recursive: true })
  copyFileSync(index, join(DIST, r, 'index.html'))
}
console.log(`route pages: ${routes.length} (${routes.join(', ')})`)
