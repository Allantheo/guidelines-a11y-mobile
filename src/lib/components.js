/**
 * All content comes from ./data (CLAUDE.md §8.4): components/*.json for published components,
 * catalog.json for categories and the priority list. Adding a JSON file adds a page and a card.
 */
import catalog from '/data/catalog.json'
import sourceMeta from '/data/sources.json'

const modules = import.meta.glob('/data/components/*.json', { eager: true, import: 'default' })

export const NOT_COVERED = 'NOT COVERED BY SOURCES'

export const components = Object.values(modules).filter((c) => c && c.id)

export const getComponent = (id) => components.find((c) => c.id === id)

export const categories = catalog.categories

export const categoryLabel = (id) => categories.find((c) => c.id === id)?.label

/** Catalog entries in priority order; `data` is set when the component is published. */
export const catalogItems = [
  ...catalog.components,
  ...components.filter((c) => !catalog.components.some((e) => e.id === c.id)),
].map((entry, i) => {
  const data = getComponent(entry.id) ?? null
  return {
    id: entry.id,
    index: i + 1,
    name: data?.name ?? entry.name,
    category: data?.category?.id ?? entry.category,
    icon: data?.icon ?? entry.icon,
    data,
  }
})

export const publishedItems = catalogItems.filter((i) => i.data)

/** Most recent "updated" date across published components (ISO string), or null. */
export const lastUpdated = () =>
  publishedItems.map((i) => i.data.updated).filter(Boolean).sort().at(-1) ?? null

/** Human name of any component id (published or coming soon). */
export const componentName = (id) => catalogItems.find((i) => i.id === id)?.name

export const isNotCovered = (v) => v === NOT_COVERED

export const isNotApplicable = (v) => Boolean(v && typeof v === 'object' && v.status === 'NOT_APPLICABLE')

const isPlatformSplit = (v) =>
  Boolean(v && typeof v === 'object' && !Array.isArray(v) && ('ios' in v || 'android' in v) && !('en' in v))

/** Value for the selected platform: a {ios, android} split is resolved, anything else applies to both. */
export const forPlatform = (v, platform) => (isPlatformSplit(v) ? v[platform] : v)

/** Language of a source quote, from its file path (quotes are never translated). */
export function quoteLang(file = '') {
  return /(\.fr\.md$|-fr\.md$|\/fr\/|wcag22-fr\/|\.fr(-rCA)?\.xml\.md$|research\/(fabernovel|disic)-)/.test(file) ? 'fr' : 'en'
}

/**
 * Public description of a source file: { title, author, url, lang } (data/sources.json, built by
 * scripts/build-source-meta.mjs from each file's header). The internal path stays in the data, never in the UI.
 */
export const sourceInfo = (file) => sourceMeta[file] ?? null

/** Refs that support one field of a block (field-level attribution, CLAUDE.md §4). */
export const refsForField = (block, field) => (block.refs ?? []).filter((r) => r.fields?.includes(field))

/** True when every ref is a Practitioner source (CLAUDE.md §2: say so in the UI). */
export const practitionerOnly = (refs = []) =>
  refs.length > 0 && refs.every((r) => r.authority === 'Practitioner')

/** All refs anywhere in a node. */
export function collectRefs(node, out = []) {
  if (Array.isArray(node)) node.forEach((n) => collectRefs(n, out))
  else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (k === 'refs' && Array.isArray(v)) out.push(...v)
      else collectRefs(v, out)
    }
  }
  return out
}

/** Every NOT_APPLICABLE decision in a component, with its location label key. */
export function collectNotApplicable(data) {
  const out = []
  for (const [sec, blocks] of [
    ['navigationFocus', data.navigationFocus],
    ['screenReader', data.screenReader],
  ]) {
    for (const [plat, block] of Object.entries(blocks)) {
      for (const [field, v] of Object.entries(block)) {
        if (isNotApplicable(v)) out.push({ section: sec, platform: plat, field, value: v })
      }
    }
  }
  return out
}

/* ---------- Audience views (CLAUDE.md §3, §4) ---------- */

export const AUDIENCES = ['design', 'dev', 'qa']

/** True when an item tagged with `audience` is shown in `view` ("all" shows everything). */
export const inView = (audience, view) => view === 'all' || Boolean(audience?.includes(view))

/** Anchor (DOM id) of an item. Do / don't cards get their own ids in the Design view. */
export const anchors = {
  wcag: (sc) => `wcag-${sc.replaceAll('.', '-')}`,
  responsibility: (id) => `resp-${id}`,
  mistake: (id) => `mistake-${id}`,
  do: (id) => `do-${id}`,
  dont: (id) => `dont-${id}`,
  focusField: (f) => `focus-${f}`,
  srField: (f) => `sr-${f}`,
  annotation: (id) => `annotation-${id}`,
  focusStop: (n) => `focus-stop-${n}`,
  step: (id) => `test-${id}`,
}

/** Resolves an "essentials" pointer ("wcag:2.5.3", "responsibility:<id>", "mistake:<id>"). */
export function resolveEssential(data, pointer, view) {
  const [kind, key] = pointer.split(':')
  if (kind === 'wcag') {
    const item = data.wcag.find((c) => c.sc === key)
    return item && { kind, item, anchor: anchors.wcag(key) }
  }
  if (kind === 'responsibility') {
    const item = data.responsibility.find((r) => r.id === key)
    return item && { kind, item, anchor: view === 'design' ? anchors.do(key) : anchors.responsibility(key) }
  }
  if (kind === 'mistake') {
    const item = data.commonMistakes.find((m) => m.id === key)
    return item && { kind, item, platforms: item.platforms, anchor: view === 'design' ? anchors.dont(key) : anchors.mistake(key) }
  }
  return null
}

/** Do (responsibility rows tagged design) and don't (mistakes tagged design) cards for a platform. */
export function doDont(data, platform) {
  return {
    dos: data.responsibility.filter((r) => r.audience?.includes('design') && r.designSummary && forPlatform(r.designSummary.text, platform)),
    donts: data.commonMistakes.filter(
      (m) => m.audience?.includes('design') && m.designSummary && (!m.platforms || m.platforms.includes(platform)),
    ),
  }
}

/** Exact spoken output is shown only when it comes from an Observed source (CLAUDE.md §2). */
export function observedAnnouncement(block) {
  const v = block.exampleAnnouncement
  if (!v || isNotCovered(v) || isNotApplicable(v)) return null
  const refs = refsForField(block, 'exampleAnnouncement')
  return refs.length && refs.every((r) => r.authority === 'Observed') ? v : null
}

/** Every item marked needsReview, with where it lives (anchor, platform it needs). */
export function needsReviewItems(data) {
  const out = []
  for (const c of data.wcag) {
    if (c.needsReview) out.push({ anchor: anchors.wcag(c.sc), label: { sc: c.sc, title: c.title } })
    for (const t of c.thresholds ?? [])
      if (t.needsReview)
        out.push({
          anchor: anchors.wcag(c.sc),
          platform: t.platform === 'all' ? null : t.platform,
          label: { sc: c.sc, title: c.title, value: t.value },
        })
  }
  for (const [plat, b] of Object.entries(data.navigationFocus))
    if (b.needsReview) out.push({ anchor: 'navigation-focus', platform: plat, label: { section: 'navigationFocus', platform: plat } })
  for (const [sr, b] of Object.entries(data.screenReader))
    if (b.needsReview)
      out.push({ anchor: 'screen-reader', platform: sr === 'voiceOver' ? 'ios' : 'android', label: { section: 'screenReader', sr } })
  for (const r of data.responsibility)
    if (r.needsReview) out.push({ anchor: anchors.responsibility(r.id), label: { title: r.aspect } })
  for (const m of data.commonMistakes)
    if (m.needsReview)
      out.push({ anchor: anchors.mistake(m.id), platform: m.platforms?.length === 1 ? m.platforms[0] : null, label: { title: m.text } })
  for (const a of data.annotatedExample?.annotations ?? [])
    if (a.needsReview) out.push({ anchor: anchors.annotation(a.id), label: { title: a.target } })
  return out
}
