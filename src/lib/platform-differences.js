/**
 * "iOS / Android differences" (docs/rules/content.md, §4): each row of a component's `platformDifferences`
 * points to existing data; this resolves the pointer into one cell per platform, each with its own refs.
 * No new text: a cell is the data field itself. Plain module (no Vite imports), so scripts/check-data.mjs uses it too.
 *
 * Pointers ("source"):
 *   screenReader.<field>             voiceOver / talkBack field, with the refs whose `fields` include it
 *   navigationFocus.<field>          ios / android field, same
 *   responsibility.<id>.system|developer   the row's per-platform value, with the row's refs
 *   responsibility.<id>.api          ios_api / android_api, with the row's refs
 *   thresholds.<sc>.<kind>           that criterion's thresholds of this kind for each platform
 */
export const PLATFORMS = ['ios', 'android']
const READER = { ios: 'voiceOver', android: 'talkBack' }
const NOT_COVERED = 'NOT COVERED BY SOURCES'

const fieldRefs = (block, field) => (block?.refs ?? []).filter((r) => r.fields?.includes(field))
const split = (v, p) => (v && typeof v === 'object' && !('en' in v) && ('ios' in v || 'android' in v) ? v[p] : v)

/** Cells of one pointer: { ios: [{ value, refs, kind?, code? }], android: [...] }, or null if it does not resolve. */
export function resolveDifference(data, source) {
  const [kind, a, b] = source.split('.')
  const cells = {}
  for (const p of PLATFORMS) {
    if (kind === 'screenReader' || kind === 'navigationFocus') {
      const block = kind === 'screenReader' ? data.screenReader?.[READER[p]] : data.navigationFocus?.[p]
      if (!block || !(a in block)) return null
      cells[p] = [{ value: block[a], refs: fieldRefs(block, a) }]
    } else if (kind === 'responsibility') {
      const row = data.responsibility?.find((r) => r.id === a)
      if (!row) return null
      if (b === 'api') cells[p] = [{ value: row[`${p}_api`], refs: row.refs ?? [], code: true }]
      else if (b === 'system' || b === 'developer') cells[p] = [{ value: split(row[b], p), refs: row.refs ?? [] }]
      else return null
    } else if (kind === 'thresholds') {
      // The criterion number contains dots: thresholds.2.5.8.platform-recommendation
      const parts = source.split('.')
      const sc = parts.slice(1, -1).join('.')
      const tkind = parts.at(-1)
      const c = data.wcag?.find((w) => w.sc === sc)
      if (!c) return null
      cells[p] = (c.thresholds ?? []).filter((t) => t.kind === tkind && t.platform === p).map((t) => ({ value: t.value, refs: t.refs ?? [], kind: t.kind }))
    } else return null
  }
  return cells
}

const missing = (v) => v === undefined || v === null || v === '' || v === NOT_COVERED || (typeof v === 'object' && v.status === 'NOT_APPLICABLE')

/** True when a platform has no usable value: NOT COVERED or not applicable is not a confirmed difference. */
export const cellsIncomplete = (cells) => PLATFORMS.some((p) => !cells[p]?.length || cells[p].some((c) => missing(c.value)))

/** The rows to display, in data order: rows whose pointer resolves with a value on both platforms. */
export const platformDifferences = (data) =>
  (data.platformDifferences ?? [])
    .map((row) => ({ ...row, cells: resolveDifference(data, row.source) }))
    .filter((row) => row.cells && !cellsIncomplete(row.cells))
