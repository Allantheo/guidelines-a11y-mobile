#!/usr/bin/env node
/**
 * Data checker (docs/rules/content.md, "Verification checklist"). Checks data/components/*.json,
 * data/wcag/*.json and data/wcag-principles.json:
 *  - every ref has file, section, quote and authority; the file exists in ./sources; the quote is at most
 *    25 words and is found word for word in the file (Markdown links, emphasis, blockquote markers, HTML
 *    tags such as table cells, typographic quotes and whitespace are normalised on both sides);
 *  - every localized object has both `en` and `fr`;
 *  - WCAG criterion files: number, English title and level match WCAG 2.2, French title matches the
 *    authorized translation, principle exists, the Understanding page is saved, a NOT COVERED field is
 *    listed in gaps; every criterion used by a component has its own file;
 *  - components: tagline length, keyCriteria and essentials point to existing items.
 * Usage: npm run check:data
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { cellsIncomplete, resolveDifference } from '../src/lib/platform-differences.js'

const ROOT = new URL('..', import.meta.url).pathname
const SOURCES = join(ROOT, 'sources')
const AUTHORITIES = ['W3C', 'Platform', 'Practitioner', 'Observed']
const NC = 'NOT COVERED BY SOURCES'
const errors = []
const err = (where, msg) => errors.push(`${where}: ${msg}`)

const norm = (s) =>
  s
    .replace(/\r/g, '')
    .replace(/<\/?[a-zA-Z][^>]*>/g, ' ')
    .replace(/^[ \t]*>[ \t]?/gm, '')
    .replace(/\\/g, '')
    .replace(/!?\[([^\]]*)\]\((?:[^()]|\([^()]*\))*\)/g, '$1')
    .replace(/[*[\]]/g, '')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/ | /g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const fileCache = new Map()
const sourceText = (file) => {
  if (!fileCache.has(file)) {
    const p = join(SOURCES, file)
    fileCache.set(file, existsSync(p) ? norm(readFileSync(p, 'utf8')) : null)
  }
  return fileCache.get(file)
}

// Public title, author and link of each source file (the UI never shows the internal path).
const sourceMeta = JSON.parse(readFileSync(join(ROOT, 'data/sources.json'), 'utf8'))

function checkRef(where, r) {
  const m = sourceMeta[r.file]
  if (!m?.title || !m?.author) err(where, `${r.file} has no title or author in data/sources.json (run npm run sources:meta)`)
  for (const k of ['file', 'section', 'quote', 'authority']) if (!r[k]) err(where, `ref without ${k}`)
  if (r.authority && !AUTHORITIES.includes(r.authority)) err(where, `ref authority "${r.authority}" is not one of ${AUTHORITIES.join(', ')}`)
  if (!r.file || !r.quote) return
  const text = sourceText(r.file)
  if (text === null) return err(where, `ref file not found: sources/${r.file}`)
  const words = r.quote.trim().split(/\s+/).length
  if (words > 25) err(where, `quote has ${words} words (max 25): "${r.quote.slice(0, 60)}…"`)
  if (!text.includes(norm(r.quote))) err(where, `quote not found in ${r.file}: "${r.quote.slice(0, 80)}"`)
}

/** Walks a JSON value: refs arrays and localized objects. */
function walk(where, v, path = '') {
  if (Array.isArray(v)) return v.forEach((x, i) => walk(where, x, `${path}[${i}]`))
  if (!v || typeof v !== 'object') return
  const keys = Object.keys(v)
  if (keys.includes('en') || keys.includes('fr')) {
    if (!v.en) err(where, `${path}: missing "en"`)
    if (!v.fr) err(where, `${path}: missing "fr"`)
  }
  for (const [k, x] of Object.entries(v)) {
    if (k === 'refs' && Array.isArray(x)) x.forEach((r, i) => checkRef(`${where} ${path}.refs[${i}]`, r))
    else walk(where, x, path ? `${path}.${k}` : k)
  }
}

const readJson = (p) => {
  try {
    return JSON.parse(readFileSync(p, 'utf8'))
  } catch (e) {
    err(p, `invalid JSON (${e.message})`)
    return null
  }
}

// ---- WCAG criterion pages
const wcagDir = join(ROOT, 'data/wcag')
const wcag22 = norm(readFileSync(join(SOURCES, 'w3c-wcag22/wcag22.md'), 'utf8'))
const wcag22fr = norm(readFileSync(join(SOURCES, 'w3c-wcag22-fr/wcag22-fr.md'), 'utf8'))
const principles = readJson(join(ROOT, 'data/wcag-principles.json')) ?? []
walk('data/wcag-principles.json', principles)
const criteria = new Map()
for (const f of readdirSync(wcagDir).filter((f) => f.endsWith('.json'))) {
  const where = `data/wcag/${f}`
  const c = readJson(join(wcagDir, f))
  if (!c) continue
  criteria.set(c.sc, c)
  walk(where, c)
  if (`${c.sc}.json` !== f) err(where, `file name does not match sc "${c.sc}"`)
  if (!principles.some((p) => p.n === c.principle)) err(where, `unknown principle "${c.principle}"`)
  if (!['A', 'AA', 'AAA'].includes(c.level)) err(where, `bad level "${c.level}"`)
  if (!wcag22.includes(`Success Criterion ${c.sc} ${c.title?.en} [](#${c.slug})`) && !wcag22.includes(`Success Criterion ${c.sc} ${c.title?.en}`))
    err(where, `English title not found in WCAG 2.2: "${c.sc} ${c.title?.en}"`)
  const at = wcag22.indexOf(`Success Criterion ${c.sc} ${c.title?.en}`)
  const level = at >= 0 ? wcag22.slice(at, at + 600).match(/\(Level (A{1,3})\)/)?.[1] : null
  if (level && level !== c.level) err(where, `level ${c.level} differs from WCAG 2.2 (${level})`)
  if (!wcag22fr.includes(`Critère de succès ${c.sc} ${norm(c.title?.fr ?? '')}`)) err(where, `French title not found in the authorized translation: "${c.title?.fr}"`)
  // Official text: one quote from WCAG 2.2 and one from the authorized French translation, in this criterion's section.
  for (const [file, head] of [['w3c-wcag22/wcag22.md', 'Success Criterion'], ['w3c-wcag22-fr/wcag22-fr.md', 'Critère de succès']]) {
    const r = c.officialText?.refs?.find((x) => x.file === file)
    if (!r) err(where, `officialText has no quote from ${file}`)
    else if (!r.section.startsWith(`${head} ${c.sc} `)) err(where, `officialText quote from ${file} is not in the section of ${c.sc}`)
  }
  if (!existsSync(join(SOURCES, 'w3c-understanding-wcag22', `${c.slug}.md`))) err(where, `Understanding page not saved: ${c.slug}.md`)
  for (const field of ['intent', 'benefits', 'mobile']) {
    const block = c[field]
    if (!block) err(where, `missing "${field}"`)
    else if (block.text === NC) {
      if (!c.gaps?.some((g) => g.field === field)) err(where, `${field} is NOT COVERED but not listed in gaps`)
    } else if (!block.refs?.length) err(where, `${field} has no refs`)
  }
}

// ---- Components
const compDir = join(ROOT, 'data/components')
for (const f of readdirSync(compDir).filter((f) => f.endsWith('.json'))) {
  const where = `data/components/${f}`
  const d = readJson(join(compDir, f))
  if (!d) continue
  walk(where, d)
  const tl = d.overview?.tagline
  for (const l of ['en', 'fr']) if (tl?.[l] && tl[l].length > 75) err(where, `tagline (${l}) longer than 75 characters`)
  const scs = new Set(d.wcag.map((c) => c.sc))
  for (const sc of scs) if (!criteria.has(sc)) err(where, `criterion ${sc} has no page in data/wcag/`)
  for (const k of d.keyCriteria ?? []) {
    if (!scs.has(k.sc)) err(where, `keyCriteria ${k.sc} is not in wcag[]`)
    if (!k.reason?.en || !k.reason?.fr) err(where, `keyCriteria ${k.sc} has no reason`)
    if (!['claude', 'owner'].includes(k.decidedBy)) err(where, `keyCriteria ${k.sc}: decidedBy must be "claude" or "owner"`)
  }
  if (d.keyCriteria && (d.keyCriteria.length < 4 || d.keyCriteria.length > 5)) err(where, `keyCriteria must have 4 to 5 items`)
  // iOS / Android differences: each pointer resolves to a value on both platforms, each with refs.
  const diffIds = new Set()
  for (const r of d.platformDifferences ?? []) {
    const w = `platformDifferences ${r.id}`
    if (!r.id || diffIds.has(r.id)) err(where, `${w}: missing or duplicate id`)
    diffIds.add(r.id)
    if (!r.aspect?.en || !r.aspect?.fr) err(where, `${w}: aspect needs en and fr`)
    if (!r.reason?.en || !r.reason?.fr) err(where, `${w}: no reason`)
    if (!['claude', 'owner'].includes(r.decidedBy)) err(where, `${w}: decidedBy must be "claude" or "owner"`)
    const cells = resolveDifference(d, r.source ?? '')
    if (!cells) err(where, `${w}: source "${r.source}" does not resolve`)
    else if (cellsIncomplete(cells)) err(where, `${w}: a platform is NOT COVERED or not applicable (not a confirmed difference)`)
    else for (const [pl, list] of Object.entries(cells)) list.forEach((c, i) => { if (!c.refs.length) err(where, `${w}: ${pl} cell ${i + 1} has no refs`) })
  }
  for (const p of d.essentials ?? []) {
    const [kind, key] = p.split(':')
    const list = kind === 'wcag' ? d.wcag.map((c) => c.sc) : kind === 'responsibility' ? d.responsibility.map((r) => r.id) : kind === 'mistake' ? d.commonMistakes.map((m) => m.id) : []
    if (!list.includes(key)) err(where, `essentials pointer "${p}" does not resolve`)
  }
}

if (errors.length) {
  console.log(errors.map((e) => `FAIL ${e}`).join('\n'))
  console.log(`\n${errors.length} problem(s)`)
  process.exit(1)
}
console.log(`ok: ${criteria.size} criteria, ${readdirSync(compDir).filter((f) => f.endsWith('.json')).length} component(s), all quotes found`)
