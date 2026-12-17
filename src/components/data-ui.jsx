import { createContext, useContext, useId } from 'react'
import { Link } from 'react-router'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { usePlatform } from '../lib/platform.jsx'
import {
  componentName,
  forPlatform,
  getComponent,
  isNotApplicable,
  isNotCovered,
  practitionerOnly,
  quoteLang,
  sourceInfo,
} from '../lib/components.js'
import { UiIcon } from './Icons.jsx'
import { getCriterion } from '../lib/wcag.js'

/** Conflicts of the component being displayed, so items can show their explanation. */
export const ConflictsContext = createContext([])

/*
 * Context for repeated controls ("Sources (2)", "Details", "Why?", "Conflict between sources"): inside an item,
 * each control keeps its visible label first and adds a short context, "<section or item title>, <n>", so every
 * control on the page has a unique name (e.g. "Sources: Common mistakes, 3 (2)").
 */
const ItemContext = createContext(null)

/** Provides the item name (a plain string or a localized / per-platform data value) to the controls inside. */
export function ItemScope({ value, children }) {
  const { loc } = useI18n()
  const { platform } = usePlatform()
  const v = forPlatform(value, platform)
  const name = typeof v === 'string' ? v : v && typeof v === 'object' ? loc(v) : null
  return <ItemContext.Provider value={typeof name === 'string' ? name : null}>{children}</ItemContext.Provider>
}

/**
 * A control's visible label plus the item context. The full name is one visually hidden string, and the visible
 * label is aria-hidden (not focusable, the name starts with it), so the separator is exact in each language
 * ("Sources: …", "Sources : …") instead of the extra space browsers add around a hidden span.
 */
export function ContextLabel({ label, suffix = '' }) {
  const { t } = useI18n()
  const name = useContext(ItemContext)
  if (!name) return <>{label}{suffix}</>
  return (
    <>
      <span aria-hidden="true">
        {label}
        {suffix}
      </span>
      {/* A label ending with "?" needs no colon: "Why? Announcements by case, 2". */}
      <span className="sr-only">{`${label}${/[?？]\s*$/.test(label) ? ' ' : t('label.contextSep')}${name}${suffix}`}</span>
    </>
  )
}

/*
 * Badges: own text AND own glyph, never colour alone (CLAUDE.md §5–6).
 * Text is ink / danger / ok on white or light tints: all >= 5.6:1.
 */
const BADGE = {
  W3C: ['◆', 'border-line-strong bg-white text-ink'],
  Platform: ['■', 'border-line-strong bg-white text-ink'],
  Practitioner: ['▲', 'border-accent-edge bg-accent-soft text-ink'],
  Observed: ['●', 'border-ok bg-ok-soft text-ink'],
  Interpreted: ['≈', 'border-dashed border-ink bg-white text-ink'],
  conflict: ['⚠', 'border-danger bg-danger-soft text-danger'],
  needsReview: ['?', 'border-accent-edge bg-white text-ink'],
  notCovered: ['∅', 'border-dashed border-line-strong bg-cream text-ink'],
  notApplicable: ['–', 'border-line-strong bg-white text-ink'],
  practitionerOnly: ['▲', 'border-accent-edge bg-accent-soft text-ink'],
  'wcag-requirement': ['◆', 'border-ink bg-white text-ink'],
  'platform-recommendation': ['■', 'border-line-strong bg-white text-ink'],
  'practitioner-threshold': ['▲', 'border-accent-edge bg-accent-soft text-ink'],
  below: ['↓', 'border-danger bg-danger-soft text-danger'],
  meets: ['=', 'border-ok bg-ok-soft text-ok'],
  exceeds: ['↑', 'border-ok bg-ok-soft text-ok'],
  level: ['', 'border-ink bg-white text-ink'],
  translated: ['⇄', 'border-line-strong bg-white text-ink'],
}

export function Badge({ kind, children, srPrefix }) {
  const [glyph, cls] = BADGE[kind] ?? BADGE.level
  return (
    <span
      className={`relative inline-flex max-w-full items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold [overflow-wrap:anywhere] ${cls}`}
    >
      {glyph && <span aria-hidden="true">{glyph}</span>}
      {srPrefix && <span className="sr-only">{srPrefix} </span>}
      {children}
    </span>
  )
}

export function AuthorityBadge({ authority }) {
  const { t } = useI18n()
  return (
    <Badge kind={authority} srPrefix={t('badge.authorityPrefix')}>
      {t(`badge.${authority}`)}
    </Badge>
  )
}

/** needsReview, practitioner-only and conflict flags for one item. */
export function Flags({ node, refs, conflictIds }) {
  const { t } = useI18n()
  const r = refs ?? node?.refs
  const ids = conflictIds ?? node?.conflictIds ?? []
  const items = []
  if (node?.needsReview) items.push(<Badge key="r" kind="needsReview">{t('badge.needsReview')}</Badge>)
  if (practitionerOnly(r)) items.push(<Badge key="p" kind="practitionerOnly">{t('badge.practitionerOnly')}</Badge>)
  if (!items.length && !ids.length) return null
  return (
    <span className="mt-2 flex flex-wrap items-start gap-1.5">
      {items}
      {ids.map((id) => (
        <ConflictPanel key={id} id={id} />
      ))}
    </span>
  )
}

/** Small ⚠ badge; the explanation sits in a collapsed panel. */
export function ConflictPanel({ id }) {
  const { t, loc } = useI18n()
  const conflict = useContext(ConflictsContext).find((c) => c.id === id)
  if (!conflict) return null
  return (
    <details className="group w-full">
      <summary className="inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-md border border-danger bg-danger-soft px-2 py-0.5 text-xs font-bold text-danger max-w-full [overflow-wrap:anywhere]">
        <span aria-hidden="true">⚠</span>
        <ContextLabel label={t('badge.conflictExplain')} />
        <UiIcon name="chevron" className="size-3.5 transition-transform group-open:rotate-90" strokeWidth={2.5} />
      </summary>
      <div className="mt-2 rounded-2xl border border-danger/40 bg-white p-4 text-sm">
        <p className="font-bold">{loc(conflict.fieldLabel)}</p>
        <ol className="mt-2 space-y-3">
          {conflict.claims.map((cl, i) => (
            <li key={i}>
              <p>
                <span className="font-semibold">{t('conflict.claim', { n: i + 1 })}</span> — {loc(cl.text)}
              </p>
              <ItemScope value={`${loc(conflict.fieldLabel)}, ${t('conflict.claim', { n: i + 1 })}`}>
                <Refs refs={cl.refs} />
              </ItemScope>
            </li>
          ))}
        </ol>
        {conflict.note && (
          <p className="mt-3 text-muted">
            <span className="font-semibold text-ink">{t('label.note')}</span> {loc(conflict.note)}
          </p>
        )}
      </div>
    </details>
  )
}

/** One data value: localized text, platform split, code, NOT COVERED or NOT_APPLICABLE. */
/** `platform` overrides the platform selector (the iOS / Android differences table shows both). */
export function Value({ value, code = false, platform: fixed }) {
  const { t, loc } = useI18n()
  const { platform: selected } = usePlatform()
  const v = forPlatform(value, fixed ?? selected)
  if (v === undefined || v === null) return null
  if (isNotCovered(v)) return <Badge kind="notCovered">{t('badge.notCovered')}</Badge>
  if (isNotApplicable(v)) return <NotApplicable value={v} />
  if (typeof v === 'object') {
    const l = loc(v)
    return isRegional(l) ? <RegionalText value={l} /> : <>{l}</>
  }
  if (code)
    return (
      <code className="break-words rounded-md bg-cream px-1.5 py-0.5 font-mono text-[0.85em] text-ink">{v}</code>
    )
  return <span>{v}</span>
}

function NotApplicable({ value }) {
  const { t, loc } = useI18n()
  return (
    <span className="block">
      <Badge kind="notApplicable">{t('badge.notApplicable')}</Badge>{' '}
      <span>{loc(value.justification)}</span> <span className="text-muted">{t('na.decidedBy')}</span>
      {value.seeAlso?.length > 0 && (
        <span className="mt-1 block text-muted">
          {t('na.seeAlso')}{' '}
          {value.seeAlso.map((id, i) => (
            <span key={id}>
              {i > 0 && ', '}
              {getComponent(id) ? (
                <Link to={`/components/${id}`} className="font-semibold text-ink underline">
                  {loc(componentName(id))}
                </Link>
              ) : (
                <>
                  {loc(componentName(id)) ?? id} {t('na.comingSoon')}
                </>
              )}
            </span>
          ))}
        </span>
      )}
    </span>
  )
}

/** Discreet, collapsed list of sources. Quotes keep their own language. */
export function Refs({ refs: all, platform: fixed }) {
  const { tn, t } = useI18n()
  const { platform: selected } = usePlatform()
  const platform = fixed ?? selected
  // A ref tagged with a platform is hidden on the other platform.
  const refs = all?.filter((r) => !r.platform || r.platform === platform)
  if (!refs?.length) return null
  const groups = groupRefs(refs)
  return (
    <details className="group mt-2">
      <summary className="inline-flex min-h-6 cursor-pointer items-center gap-1 text-xs font-semibold text-muted underline decoration-line-strong underline-offset-4 hover:text-ink max-w-full [overflow-wrap:anywhere]">
        <UiIcon name="chevron" className="size-3.5 transition-transform group-open:rotate-90" strokeWidth={2.5} />
        <ContextLabel label={tn('refs.label', groups.length)} suffix={` (${groups.length})`} />
      </summary>
      <ul className="mt-2 space-y-3 rounded-2xl bg-cream p-3 text-sm">
        {groups.map((g) => (
          <li key={g.key}>
            <div className="flex flex-wrap items-center gap-2">
              <AuthorityBadge authority={g.authority} />
              <SourceName file={g.file} anchor={g.entries.map(sourceAnchor).find(Boolean)} />
              {g.locale && (
                <span className="rounded-md border border-line-strong bg-white px-2 py-0.5 text-xs font-bold text-ink">
                  {t(`region.${g.locale}`)}
                </span>
              )}
            </div>
            {g.entries.map((r, i) => (
              <RefEntry key={i} r={r} />
            ))}
          </li>
        ))}
      </ul>
    </details>
  )
}

/** Section, page and quote of one ref. A quote that only repeats its section title is shown as "Section only". */
function RefEntry({ r }) {
  const { t } = useI18n()
  const lang = sourceInfo(r.file)?.lang ?? quoteLang(r.file)
  return (
    <>
      <p className="mt-1 text-xs text-muted [overflow-wrap:anywhere]">
        {t('label.section')} <span lang={lang}>{r.section}</span>
        {r.page ? ` · ${t('label.page', { page: r.page })}` : ''}
      </p>
      {isSectionOnly(r) ? (
        <p className="mt-1 text-xs font-semibold text-ink">{t('refs.sectionOnly')}</p>
      ) : (
        <blockquote lang={lang} className="mt-1 border-l-2 border-accent-edge pl-3">
          {r.quote}
        </blockquote>
      )}
    </>
  )
}

const flat = (s = '') => s.replace(/\s+/g, ' ').trim().toLowerCase()
/** The quote is only the section title (or its last level): it verifies nothing beyond the heading. */
const isSectionOnly = (r) => {
  const q = flat(r.quote)
  return !q || q === flat(r.section) || q === flat(r.section.split(' > ').pop())
}

/**
 * One entry per source in a panel: refs to the same file (and locale) are merged, exact repeats are dropped, and
 * a "section only" ref is dropped when the same section also has a real quote.
 */
function groupRefs(refs) {
  const groups = []
  for (const r of refs) {
    const key = `${r.file}|${r.locale ?? ''}`
    let g = groups.find((x) => x.key === key)
    if (!g) groups.push((g = { key, file: r.file, locale: r.locale, authority: r.authority, entries: [] }))
    if (!g.entries.some((e) => e.section === r.section && flat(e.quote) === flat(r.quote))) g.entries.push(r)
  }
  for (const g of groups)
    g.entries = g.entries.filter((e) => !isSectionOnly(e) || !g.entries.some((o) => o !== e && o.section === e.section && !isSectionOnly(o)))
  return groups
}

/** WCAG 2.2 and its French translation share the criterion anchors (#non-text-content…). */
const WCAG_FILES = ['w3c-wcag22/wcag22.md', 'w3c-wcag22-fr/wcag22-fr.md']
export function sourceAnchor(r) {
  if (!WCAG_FILES.includes(r.file)) return null
  const sc = r.section.match(/\b(\d+\.\d+\.\d+)\b/)?.[1]
  return (sc && getCriterion(sc)?.slug) || null
}

/**
 * A source's public title (linked to its original when known) and its author or organization.
 * The internal file path is never shown (data/sources.json, scripts/build-source-meta.mjs).
 */
export function SourceName({ file, anchor, className = '' }) {
  const s = sourceInfo(file)
  if (!s) return null
  const href = s.url && anchor ? `${s.url.split('#')[0]}#${anchor}` : s.url
  return (
    <span className={`min-w-0 text-xs [overflow-wrap:anywhere] ${className}`}>
      {href ? (
        <a href={href} lang={s.lang} className="font-semibold text-ink underline">
          {s.title}
        </a>
      ) : (
        <span lang={s.lang} className="font-semibold text-ink">
          {s.title}
        </span>
      )}
      <span className="text-muted"> · {s.author}</span>
    </span>
  )
}

/** Segmented control: a native radio group (CLAUDE.md §10). */
export function Segmented({ legend, options, value, onChange, className = '', cols }) {
  const name = useId()
  return (
    // Same pattern as the catalog chips: visible texts aria-hidden, names through aria-labelledby, so VoiceOver
    // on iOS makes one stop per option (name + radio state) and none for the legend.
    <fieldset aria-labelledby={`${name}-legend`} className={className}>
      <legend id={`${name}-legend`} aria-hidden="true" className="eyebrow mb-2 normal-case">
        {legend}
      </legend>
      <div
        // More than two options: a wrapping row, so they stay on one line whenever they fit (and wrap at large text sizes).
        className={`gap-1 rounded-2xl border border-line-strong bg-cream p-1 ${cols ? `grid ${cols}` : options.length === 2 ? 'grid grid-cols-2' : 'flex flex-wrap'}`}
      >
        {options.map((o) => (
          <label
            key={o.value}
            htmlFor={`${name}-${o.value}`}
            className="relative flex min-h-11 min-w-0 grow cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-transparent px-3 text-center text-sm [overflow-wrap:anywhere] font-semibold text-muted has-checked:border-accent-edge has-checked:bg-white has-checked:font-extrabold has-checked:text-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
          >
            {/* The invisible radio covers its whole label, so touch exploration and the screen reader focus frame match what is seen. */}
            {/* No value attribute: the raw key ("dev", "ios"…) must never surface as the name; the name is the visible label. */}
            <input
              id={`${name}-${o.value}`}
              type="radio"
              name={name}
              aria-labelledby={`${name}-${o.value}-label`}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="peer absolute -inset-0.5 m-0 cursor-pointer appearance-none opacity-0"
            />
            <UiIcon name="check" className="hidden size-4 shrink-0 peer-checked:block" strokeWidth={3} />
            <span id={`${name}-${o.value}-label`} aria-hidden="true">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Dropdown: a native <select>, so phones open their own picker. */
export function Dropdown({ legend, options, value, onChange, className = '' }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="eyebrow mb-2 block">
        {legend}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-12 w-full cursor-pointer appearance-none rounded-2xl border border-line-strong bg-white py-2 pl-4 pr-11 text-base font-bold text-ink hover:border-ink"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <UiIcon name="chevron" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 rotate-90 text-accent" strokeWidth={2.5} />
      </div>
    </div>
  )
}

/** iOS / Android switch. `onSwitch` lets the page announce what changed. */
/** iOS / Android, plus "Both" (the differences table) when the component has differences to show. */
export function PlatformSwitch({ className = '', onSwitch, withBoth = false }) {
  const { t } = useI18n()
  const { platform, selection, setPlatform } = usePlatform()
  return (
    <Segmented
      className={className}
      legend={t('platform.legend')}
      value={withBoth ? selection : platform}
      onChange={(p) => {
        setPlatform(p)
        onSwitch?.(p)
      }}
      options={(withBoth ? ['ios', 'android', 'both'] : ['ios', 'android']).map((p) => ({ value: p, label: t(`platform.${p}`) }))}
    />
  )
}

/**
 * Design view text: the plain-language summary first, the full sourced text in a "Details" disclosure.
 * Elsewhere: the full text only. `full` is what the other views show (value + flags + sources).
 */
export function DesignText({ summary, design, full, className = '' }) {
  const { t } = useI18n()
  if (!design || !summary) return <div className={className}>{full}</div>
  return (
    <div className={className}>
      <p className="text-ink">
        <Value value={summary.text} />
      </p>
      <details className="group mt-2">
        <summary className="inline-flex min-h-6 cursor-pointer items-center gap-1 text-xs font-semibold text-muted underline decoration-line-strong underline-offset-4 hover:text-ink max-w-full [overflow-wrap:anywhere]">
          <UiIcon name="chevron" className="size-3.5 transition-transform group-open:rotate-90" strokeWidth={2.5} />
          <ContextLabel label={t('details')} />
        </summary>
        <div className="mt-2 rounded-2xl border border-line bg-white p-3 text-sm">{full}</div>
      </details>
    </div>
  )
}

/** A labelled row: icon, label, value, flags and its own sources. */
export function FieldRow({ icon, label, value, refs, conflictIds, node, code, id, summary, design, children }) {
  return (
    <div id={id} tabIndex={id ? -1 : undefined} className="border-t border-line py-4 first:border-t-0 first:pt-0">
      <dt className="flex min-w-0 items-center gap-3 text-sm font-bold [overflow-wrap:anywhere]">
        {icon && (
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-cream text-ink">
            <UiIcon name={icon} />
          </span>
        )}
        {label}
      </dt>
      <dd className={`mt-1 min-w-0 text-ink ${icon ? 'pl-12' : ''}`}>
        <ItemScope value={label}>
        <DesignText
          design={design}
          summary={summary}
          full={
            children ?? (
              <>
                <Value value={value} code={code} />
                <Refs refs={refs} />
              </>
            )
          }
        />
        <Flags node={node} refs={refs ?? []} conflictIds={conflictIds ?? []} />
        </ItemScope>
      </dd>
    </div>
  )
}

/* Regional variants (CLAUDE.md §4 bilingual): in spoken output, "fr" may hold { "fr-CA", "fr-FR" } when they differ. */
export const REGIONS = ['fr-CA', 'fr-FR']
export const isRegional = (v) => !!v && typeof v === 'object' && REGIONS.every((r) => typeof v[r] === 'string')
/** Picks one region from a value that may or may not be split. */
export const pickRegion = (v, region) => (isRegional(v) ? v[region] : v)

/** Both French variants, each labelled, each with its own lang attribute. */
export function RegionalText({ value }) {
  const { t } = useI18n()
  return (
    <span className="mt-1 block space-y-1">
      {REGIONS.map((r) => (
        <span key={r} className="block">
          <span className="font-bold">{t('region.prefix', { region: t(`region.${r}`) })} </span>
          <span lang={r}>{value[r]}</span>
        </span>
      ))}
    </span>
  )
}
