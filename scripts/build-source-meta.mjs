#!/usr/bin/env node
/**
 * Writes data/sources.json: for every source file cited in data/, its public title, author or organization,
 * original URL and language, read from the file's header (front matter). The UI shows these instead of the
 * internal file path, which stays in the data only. The source folders are git-ignored, so this runs locally
 * (npm run sources:meta) and data/sources.json is committed; the data checker fails if a cited file is missing.
 *
 * Header fields used: title, url, author, language; for repository copies without url, repository + commit +
 * original_path give the GitHub link. The organization comes from the source's id (sources/SOURCES.md).
 * Files with no header (the local corpus) are described in LOCAL below, from their INDEX.md entry and content.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
const SOURCES = join(ROOT, 'sources')

/** Publisher of each source id, as named in sources/SOURCES.md. */
const ORG = {
  'w3c-wcag22': 'W3C',
  'w3c-wcag22-fr': 'W3C',
  'w3c-wcag2ict': 'W3C',
  'w3c-wcag2mobile': 'W3C',
  'w3c-understanding-wcag22': 'W3C',
  'apple-accessibility': 'Apple',
  'apple-hig': 'Apple',
  'voiceover-guide': 'Apple',
  'android-dev': 'Google',
  'talkback-help': 'Google',
  'talkback-source': 'Google',
  'material-android': 'Google (Material Components for Android)',
  magentaa11y: 'T-Mobile (MagentaA11y)',
  atomica11y: 'Atomic A11y',
  va11ydette: 'Orange',
  'orange-guidelines': 'Orange',
}

/** Local corpus files have no front matter (sources/INDEX.md, local corpus). url: null when no online original is known. */
const LOCAL = {
  'local/Atomic_A11y_iOS.md': { title: 'Atomic A11y: Accessible iOS', author: 'Atomic A11y', url: 'https://www.atomica11y.com/accessible-ios', lang: 'en' },
  'local/atomica11y_accessible_android.md': { title: 'Atomic A11y: Accessible Android', author: 'Atomic A11y', url: 'https://www.atomica11y.com/accessible-android', lang: 'en' },
  'local/cvs-health-ios-swiftui-accessibility-techniques-4069efe0d0cbbf8f.txt': { title: 'iOS SwiftUI Accessibility Techniques', author: 'CVS Health', url: null, lang: 'en' },
  'local/github-annotation-toolkit-8a5edab282632443.txt': { title: 'Annotation Toolkit', author: 'GitHub', url: 'https://github.com/github/annotation-toolkit', lang: 'en' },
}

/** All front matter blocks at the top of a file (Orange copies have two: capture info, then the original's). */
function frontMatter(text) {
  const out = {}
  let rest = text
  for (let i = 0; i < 2; i++) {
    const m = rest.match(/^\s*---\n([\s\S]*?)\n---\n/)
    if (!m) break
    for (const line of m[1].split('\n')) {
      const kv = line.match(/^([a-z_]+):\s*(.*)$/)
      if (kv && !(kv[1] in out)) out[kv[1]] = kv[2].trim().replace(/^"(.*)"$/, '$1').replace(/^"/, '')
    }
    rest = rest.slice(m[0].length)
  }
  return out
}

// Every file cited in a ref anywhere in data/.
const cited = new Set()
const walk = (v) => {
  if (Array.isArray(v)) v.forEach(walk)
  else if (v && typeof v === 'object') {
    if (typeof v.file === 'string' && 'quote' in v) cited.add(v.file)
    Object.values(v).forEach(walk)
  }
}
for (const dir of ['data/components', 'data/wcag']) {
  for (const f of readdirSync(join(ROOT, dir)).filter((f) => f.endsWith('.json'))) walk(JSON.parse(readFileSync(join(ROOT, dir, f), 'utf8')))
}
walk(JSON.parse(readFileSync(join(ROOT, 'data/wcag-principles.json'), 'utf8')))

const meta = {}
const problems = []
for (const file of [...cited].sort()) {
  if (LOCAL[file]) {
    meta[file] = LOCAL[file]
    continue
  }
  const path = join(SOURCES, file)
  if (!existsSync(path)) {
    problems.push(`${file}: not found in sources/`)
    continue
  }
  const h = frontMatter(readFileSync(path, 'utf8'))
  const id = h.source_id || file.split('/')[0]
  const url = h.url || (h.repository && h.original_path ? `${h.repository}/blob/${h.commit || 'HEAD'}/${h.original_path}` : null)
  // Android Developers page titles carry the site's toolbar text ("Stay organized with collections …").
  // W3C Understanding pages end with " | WAI | W3C".
  const title = (h.title || '').replace(/\s*Stay organized with collections.*$/, '').replace(/\s*\| WAI \| W3C$/, '').trim()
  const author = h.author || ORG[id]
  if (!title) problems.push(`${file}: no title in its header`)
  if (!author) problems.push(`${file}: no author and no organization for source id "${id}"`)
  if (!url) problems.push(`${file}: no url in its header`)
  meta[file] = { title, author, url, lang: h.language || (/(\.fr\.md$|-fr\.md$|\/fr\/|wcag22-fr\/|\.fr(-rCA)?\.xml\.md$|research\/(fabernovel|disic)-)/.test(file) ? 'fr' : 'en') }
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
writeFileSync(join(ROOT, 'data/sources.json'), JSON.stringify(meta, null, 2) + '\n')
console.log(`data/sources.json: ${Object.keys(meta).length} source files`)
