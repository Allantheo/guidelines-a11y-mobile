import { useId, useLayoutEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { usePage } from '../lib/usePage.js'
import { usePlatform, SCREEN_READER } from '../lib/platform.jsx'
import { useView, VIEWS } from '../lib/view.jsx'
import { goToTarget, resolveHashAlias } from '../lib/useHashTarget.js'
import { anchors, doDont, getComponent, inView, isNotCovered, needsReviewItems, refsForField } from '../lib/components.js'
import { Badge, ConflictsContext, DesignText, Dropdown, FieldRow, Flags, ItemScope, PlatformSwitch, Refs, Segmented, Value } from '../components/data-ui.jsx'
import { DoDontGrid, Essentials, HearsBubble, TryIt } from '../components/design-blocks.jsx'
import { AnnouncementBody, AnnouncementList, AnnouncementStatus } from '../components/Announcements.jsx'
import AnnotatedMockup from '../components/AnnotatedMockup.jsx'
import { ComponentIcon, UiIcon } from '../components/Icons.jsx'
import { formatDate, tileClass } from '../components/Catalog.jsx'
import { criterionPath, getCriterion } from '../lib/wcag.js'
import { PLATFORMS, platformDifferences } from '../lib/platform-differences.js'
import NotFound from './NotFound.jsx'

const NAV_FIELDS = ['reach', 'activate', 'focusOrder', 'focusOnAppear', 'focusOnDismiss', 'customActions']
const SR_FIELDS = ['name', 'role', 'state', 'value', 'hint', 'exampleAnnouncement', 'onStateChange']
const designish = (v) => v === 'design' || v === 'all'
/** Sections of the Summary view, in display order. */
const SUMMARY_ORDER = ['try', 'essentials', 'hears', 'key-criteria']
/** Heading id of the iOS / Android differences, shown when the platform selector is on "Both". */
const DIFFS_ID = 'platform-differences'
const criterionVisible = (c, v) => inView(c.audience, v) || (c.thresholds ?? []).some((t) => inView(t.audience, v))
const visibleMistakes = (d, v, p) =>
  d.commonMistakes.filter((m) => (!m.platforms || m.platforms.includes(p)) && inView(m.audience, v))

/**
 * Sections in page order, with the views they appear in. In the Design view, design-tagged
 * responsibility rows and mistakes are shown as do / don't cards instead of their own sections.
 */
const SECTIONS = [
  // Native components are developer information: shown in Development and All only.
  { id: 'overview', key: 'overview', show: (d, v) => v === 'dev' || v === 'all' },
  { id: 'essentials', key: 'essentials', show: (d, v) => (designish(v) || v === 'summary') && d.essentials?.length > 0 },
  {
    id: 'do-dont',
    key: 'doDont',
    platform: true,
    show: (d, v, p) => {
      const { dos, donts } = doDont(d, p)
      return designish(v) && dos.length + donts.length > 0
    },
  },
  { id: 'try', key: 'try', show: (d, v) => (designish(v) || v === 'summary') && Boolean(d.demo) },
  { id: 'hears', key: 'hears', reader: true, show: (d, v) => v !== 'dev' },
  {
    id: 'example',
    key: 'example',
    platform: true,
    show: (d, v) => Boolean(d.annotatedExample?.mockup) && d.annotatedExample.annotations.some((a) => inView(a.audience, v)),
  },
  { id: 'wcag', key: 'wcag', show: (d, v) => d.wcag.some((c) => criterionVisible(c, v)) },
  {
    id: 'navigation-focus',
    key: 'navigationFocus',
    platform: true,
    show: (d, v, p) => NAV_FIELDS.some((f) => inView(d.navigationFocus[p].audience?.[f], v)),
  },
  {
    id: 'screen-reader',
    key: 'screenReader',
    reader: true,
    show: (d, v, p) => SR_FIELDS.some((f) => inView(d.screenReader[SCREEN_READER[p]].audience?.[f], v)),
  },
  {
    id: 'responsibility',
    key: 'responsibility',
    platform: true,
    show: (d, v) => v !== 'design' && d.responsibility.some((r) => inView(r.audience, v)),
  },
  { id: 'mistakes', key: 'commonMistakes', platform: true, show: (d, v, p) => v !== 'design' && visibleMistakes(d, v, p).length > 0 },
  { id: 'testing', key: 'testing', reader: true, show: (d, v, p) => d.testing[SCREEN_READER[p]].some((s) => inView(s.audience, v)) },
  // Summary only: number, title and level of the key criteria, each linked to the full criterion.
  { id: 'key-criteria', key: 'keyCriteria', show: (d, v) => v === 'summary' && d.keyCriteria?.length > 0 },
]
const sectionsFor = (d, v, p) =>
  v === 'summary'
    ? SUMMARY_ORDER.map((id) => SECTIONS.find((s) => s.id === id)).filter((s) => s.show(d, v, p))
    : SECTIONS.filter((s) => s.show(d, v, p))

export default function ComponentPage() {
  const { id } = useParams()
  const data = getComponent(id)
  if (!data) return <NotFound />
  return (
    <ConflictsContext.Provider value={data.conflicts}>
      <ComponentContent key={data.id} data={data} />
    </ConflictsContext.Provider>
  )
}

function ComponentContent({ data }) {
  const { t, tn, loc, lang } = useI18n()
  const { platform, selection, setPlatform } = usePlatform()
  const { view, setView } = useView()
  // "Both" (third platform option): the page shows only the iOS / Android differences table.
  const hasDiffs = platformDifferences(data).length > 0
  const both = selection === 'both' && hasDiffs
  const [focusDiffs, setFocusDiffs] = useState(false)
  const h1Ref = usePage(loc(data.name), loc(data.tagline))
  const { hash, key } = useLocation()
  const [announce, setAnnounce] = useState('')
  const [pending, setPending] = useState(null)
  const [ready, setReady] = useState(false)
  const [focusView, setFocusView] = useState(false)
  const sr = SCREEN_READER[platform]
  const visible = sectionsFor(data, view, platform)

  // Every component page opens on Summary (the page is keyed by component id, so this runs on each open).
  // Never on the differences-only view either: "Both" left on another page returns to its single platform.
  useLayoutEffect(() => {
    setView('summary')
    if (selection === 'both') setPlatform(platform)
    setReady(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // A link to an item hidden by the current view (for example a deep link to a section outside
  // the summary) switches to "All", then lands on the item.
  useLayoutEffect(() => {
    if (!ready || !hash) return
    const target = decodeURIComponent(hash.slice(1))
    if (resolveHashAlias(target) !== target) return // old id: redirected by useHashTarget first
    if (document.getElementById(target)) return
    // A link never opens the differences-only view: "Both" is chosen with the selector or the Summary button.
    if (target === DIFFS_ID) return
    // Under Both, an item of the reference is not displayed: return to the last single platform.
    if (both) {
      setPlatform(platform)
      if (view !== 'all') setView('all')
      setPending(target)
      return
    }
    const card = target.replace(/^resp-/, 'do-').replace(/^mistake-/, 'dont-')
    if (card !== target && goToTarget(card)) return
    if (view !== 'all') {
      setView('all')
      setPending(target)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash, key, ready])
  useLayoutEffect(() => {
    if (pending) {
      goToTarget(pending)
      setPending(null)
    }
  }, [pending, view, selection])

  // Focus stays on the view control; the new content is announced through a live region.
  const changeView = (v) => {
    setView(v)
    const n = sectionsFor(data, v, platform).length
    setAnnounce(tn('view.announce', n, { view: t(`view.${v}`) }))
  }
  const announcePlatform = (p) => {
    const n = p === 'both' ? 1 : sectionsFor(data, view, p).length
    setAnnounce(tn('platform.announce', n, { platform: t(`platform.${p}`) }))
  }
  // "Compare iOS and Android" (Summary): the button disappears with the Summary content, so focus moves to the table's heading.
  const compare = () => {
    setPlatform('both')
    setFocusDiffs(true)
  }
  useLayoutEffect(() => {
    if (!focusDiffs) return
    goToTarget(DIFFS_ID)
    setFocusDiffs(false)
  }, [focusDiffs, selection])
  // "View the full reference": the button disappears with the Summary, so focus moves to the first section heading of All.
  const showFull = () => {
    changeView('all')
    setFocusView(true)
  }
  useLayoutEffect(() => {
    if (!focusView) return
    const first = sectionsFor(data, 'all', platform)[0]
    if (first) goToTarget(first.id)
    setFocusView(false)
  }, [focusView, view])
  const viewOptions = VIEWS.map((v) => ({ value: v, label: t(`view.${v}`) }))
  const suffix = (s) => (s.reader ? t(`sr.${sr}`) : s.platform ? t(`platform.${platform}`) : null)

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-transparent"
      />
      <article className="relative mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold underline">
          <UiIcon name="back" className="size-4" />
          {t('page.back')}
        </Link>

        <header className="mt-6">
          <p className="eyebrow flex flex-wrap items-center gap-2">
            {t('page.eyebrow')}
            <span aria-hidden="true">·</span>
            <span>{loc(data.category.label)}</span>
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <span className={`inline-flex size-16 shrink-0 items-center justify-center rounded-2xl text-accent ${tileClass(data.category.id)}`}>
              <ComponentIcon name={data.icon} className="size-8" />
            </span>
            <h1 ref={h1Ref} tabIndex={-1} className="text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-none tracking-[-0.04em]">
              {loc(data.name)}
            </h1>
          </div>
          {/* One intro under the title: the tagline in Summary (content.md §3.9), the full sourced description elsewhere. */}
          <p className="mt-5 max-w-3xl text-lg text-muted">
            {loc(view === 'summary' && data.overview.tagline ? data.overview.tagline : data.overview.description)}
          </p>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
            <span className="font-semibold text-ink">{tn('page.criteria', data.wcag.length)}</span>
            <span>{t('catalog.updated', { date: formatDate(data.updated, lang) })}</span>
            <Link to="/about#badges" className="inline-flex min-h-11 items-center font-bold text-ink underline">
              {t('page.badgesLink')}
            </Link>
          </p>
          <ReviewList data={data} />
        </header>

        <div className="mt-8 flex flex-wrap gap-4 rounded-2xl border border-line bg-white/70 p-4 sm:p-5">
          {/* Platform first, then the view: a dropdown below 768 px, a radio group above. Only one view control is displayed at a time.
              The two groups wrap onto separate rows when they do not fit side by side (tablet, large text). */}
          <PlatformSwitch className="w-full min-w-0 md:w-80" onSwitch={announcePlatform} withBoth={hasDiffs} />
          {/* Under Both there is only the differences table: no view to choose. */}
          {!both && (
            <>
              <Dropdown className="w-full min-w-0 md:hidden" legend={t('view.legend')} value={view} onChange={changeView} options={viewOptions} />
              <Segmented className="min-w-0 grow basis-[28rem] max-md:hidden" legend={t('view.legend')} value={view} onChange={changeView} options={viewOptions} />
            </>
          )}
          <output aria-live="polite" className="sr-only">
            {announce}
          </output>
        </div>

{both ? (
          <Section id={DIFFS_ID} title={t('diff.heading')}>
            <PlatformDifferences data={data} />
          </Section>
        ) : (
          <>
        {/* Table of contents: a collapsed disclosure below 768 px (content starts sooner), pills above. Only one list is displayed at a time. */}
        <nav aria-label={t('toc.label')} className="mt-6">
          <details className="group rounded-2xl border border-line-strong bg-white md:hidden">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-4 font-bold [&::-webkit-details-marker]:hidden">
              {t('toc.label')}
              <UiIcon name="chevron" className="size-4 transition-transform group-open:rotate-90" strokeWidth={2.5} />
            </summary>
            <ul className="border-t border-line px-2 py-2">
              {visible.map((s) => (
                <li key={s.id}>
                  <Link
                    to={{ hash: `#${s.id}` }}
                    className="flex min-h-11 items-center rounded-xl px-2 text-sm font-semibold no-underline hover:bg-cream"
                  >
                    {t(`section.${s.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
          <p className="eyebrow mb-2 hidden md:block">{t('toc.label')}</p>
          <ul className="hidden flex-wrap gap-2 md:flex">
            {visible.map((s) => (
              <li key={s.id}>
                <Link
                  to={{ hash: `#${s.id}` }}
                  className="inline-flex min-h-11 items-center rounded-xl border border-line-strong bg-white px-4 text-sm font-semibold no-underline hover:border-ink hover:bg-cream"
                >
                  {t(`section.${s.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {visible.map((s) => (
          <Section key={s.id} id={s.id} title={t(`section.${s.key}`)} suffix={suffix(s)}>
            <SectionBody id={s.id} data={data} view={view} platform={platform} />
          </Section>
        ))}

        {view === 'summary' && (
          <div className="mt-16 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={showFull}
              className="inline-flex min-h-14 max-w-full items-center gap-2 rounded-xl bg-accent px-6 text-lg font-bold text-on-accent hover:bg-accent-hover [overflow-wrap:anywhere]"
            >
              {t('summary.full')}
              <UiIcon name="chevron" className="size-5 shrink-0" strokeWidth={2.5} />
            </button>
            {/* Selects "Both" in the platform selector, then focus moves to the differences heading. */}
            {hasDiffs && (
              <button
                type="button"
                onClick={compare}
                className="inline-flex min-h-14 max-w-full items-center rounded-xl border-2 border-ink bg-white px-6 text-lg font-bold text-ink hover:bg-cream [overflow-wrap:anywhere]"
              >
                {t('summary.differences')}
              </button>
            )}
          </div>
        )}
          </>
        )}
      </article>
    </div>
  )
}

function SectionBody({ id, data, view, platform }) {
  const { t, loc } = useI18n()
  const sr = SCREEN_READER[platform]
  const platformName = t(`platform.${platform}`)
  switch (id) {
    case 'overview':
      return (
        <ItemScope value={t('overview.native')}>
        <div className="card p-4 sm:p-6">
          <h3 className="eyebrow">{t('overview.native')}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {data.overview[platform].map((s, i) => (
              <li key={i} className="min-w-0 max-w-full rounded-lg bg-cream px-3 py-1.5 text-sm font-semibold [overflow-wrap:anywhere]">
                <Value value={s} />
              </li>
            ))}
          </ul>
          <Refs refs={data.overview.refs} />
        </div>
        </ItemScope>
      )
    case 'essentials':
      return (
        <div className="rounded-[0.875rem] border border-line bg-white p-4 sm:p-6">
          <Essentials data={data} view={view} />
        </div>
      )
    case 'do-dont':
      return <DoDontGrid data={data} />
    case 'try':
      return <TryIt demo={data.demo} />
    case 'hears':
      return (
        <div className="card p-4 sm:p-6">
          <HearsBubble data={data} />
        </div>
      )
    case 'key-criteria':
      return (
        <ul className="grid gap-2">
          {data.keyCriteria.map((k) => {
            const c = data.wcag.find((w) => w.sc === k.sc)
            if (!c) return null
            return (
              <li key={k.sc}>
                <Link
                  to={{ hash: `#${anchors.wcag(k.sc)}` }}
                  className="card flex min-h-11 min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 no-underline hover:border-ink"
                >
                  <span className="min-w-0 grow basis-[10rem] [overflow-wrap:anywhere]">
                    <span className="font-extrabold text-muted">{c.sc}</span>{' '}
                    <span className="font-bold underline decoration-line-strong underline-offset-4">{loc(c.title)}</span>
                  </span>
                  <Badge kind="level">{t('wcag.level', { level: c.level })}</Badge>
                </Link>
              </li>
            )
          })}
        </ul>
      )
    case 'example':
      return <AnnotatedMockup example={data.annotatedExample} view={view} />
    case 'wcag':
      return (
        <>
          <p className="text-muted">{t('wcag.conformanceNote')}</p>
          <div className="mt-4 grid gap-4">
            {data.wcag
              .filter((c) => criterionVisible(c, view))
              .map((c) => (
                <Criterion key={c.sc} c={c} platform={platform} view={view} />
              ))}
          </div>
        </>
      )
    case 'navigation-focus':
      return <Fields block={data.navigationFocus[platform]} fields={NAV_FIELDS} anchor={anchors.focusField} view={view} />
    case 'screen-reader':
      return (
        <>
          <Fields block={data.screenReader[sr]} fields={SR_FIELDS} anchor={anchors.srField} view={view} />
          <AnnouncementList block={data.screenReader[sr]} headingId="announcements" />
        </>
      )
    case 'responsibility':
      return (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.responsibility
            .filter((r) => inView(r.audience, view))
            .map((r, i) => (
              <ItemScope key={r.id} value={`${t('section.responsibility')}, ${i + 1}`}>
              <li id={anchors.responsibility(r.id)} tabIndex={-1} className="card p-4 sm:p-6">
                <h3 className="text-lg font-extrabold">{loc(r.aspect)}</h3>
                <dl className="mt-3 space-y-3 text-sm">
                  <div>
                    <dt className="eyebrow">{t('field.system')}</dt>
                    <dd className="mt-1">
                      <Value value={r.system} />
                    </dd>
                  </div>
                  <div>
                    <dt className="eyebrow">{t('field.developer')}</dt>
                    <dd className="mt-1">
                      <Value value={r.developer} />
                    </dd>
                  </div>
                  <div>
                    <dt className="eyebrow">{t('field.api', { platform: platformName })}</dt>
                    <dd className="mt-1">
                      <Value value={platform === 'ios' ? r.ios_api : r.android_api} code />
                    </dd>
                  </div>
                </dl>
                <Flags node={r} />
                <Refs refs={r.refs} />
              </li>
              </ItemScope>
            ))}
        </ul>
      )
    case 'mistakes':
      return (
        <ul className="grid gap-3">
          {visibleMistakes(data, view, platform).map((m, i) => (
            <ItemScope key={m.id} value={`${t('section.commonMistakes')}, ${i + 1}`}>
            <li id={anchors.mistake(m.id)} tabIndex={-1} className="card flex gap-3 p-4 sm:gap-4 sm:p-5">
              <span
                aria-hidden="true"
                className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-danger bg-danger-soft text-sm font-extrabold text-danger"
              >
                ✕
              </span>
              <div className="min-w-0">
                <p>
                  <Value value={m.text} />
                </p>
                <Flags node={m} />
                <Refs refs={m.refs} />
              </div>
            </li>
            </ItemScope>
          ))}
        </ul>
      )
    case 'testing':
      return (
        <div className="card p-4 sm:p-6">
          <h3 className="text-lg font-extrabold">{t('testing.with', { sr: t(`sr.${sr}`) })}</h3>
          <ol className="mt-4 space-y-3">
            {data.testing[sr]
              .filter((s) => inView(s.audience, view))
              .map((step, i) => (
                <li key={step.id} id={anchors.step(step.id)} tabIndex={-1} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent text-on-accent text-xs font-extrabold"
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 pt-0.5 [overflow-wrap:anywhere]">
                    <Value value={step.text} />
                  </span>
                </li>
              ))}
          </ol>
          <ItemScope value={t('testing.with', { sr: t(`sr.${sr}`) })}>
            <Refs refs={data.testing.refs} />
          </ItemScope>
        </div>
      )
    default:
      return null
  }
}

/**
 * iOS / Android differences: only the aspects that differ (data: platformDifferences), each cell being the
 * existing data field with its refs. Ignores the platform selector. Below 768 px the table reflows into
 * stacked rows; as in the thresholds table, the native roles are restated because changing the display of
 * table elements drops their semantics in WebKit.
 */
function PlatformDifferences({ data }) {
  const { t, loc } = useI18n()
  const captionId = useId()
  const rows = platformDifferences(data)
  return (
    <>
      <p className="max-w-3xl text-muted">{t('diff.intro')}</p>
      <div className="relative mt-5 rounded-2xl border border-line bg-white">
        <table role="table" aria-labelledby={captionId} className="block w-full border-collapse text-left text-sm md:table md:table-fixed">
          {/* Visually hidden: the h2 above says the same; the caption still names the table for screen readers. */}
          <caption id={captionId} className="sr-only">
            {t('diff.caption', { name: loc(data.name) })}
          </caption>
          <thead role="rowgroup" className="sr-only left-0 top-0 block md:not-sr-only md:table-header-group">
            <tr role="row" className="border-b border-line-strong">
              <th role="columnheader" scope="col" className="eyebrow p-3 md:w-1/5 md:px-4">
                {t('diff.col.aspect')}
              </th>
              {PLATFORMS.map((p) => (
                <th key={p} role="columnheader" scope="col" className="eyebrow p-3 md:px-4">
                  {t(`platform.${p}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="block md:table-row-group">
            {rows.map((r) => (
              <tr role="row" key={r.id} id={`diff-${r.id}`} className="block border-b border-line px-3 py-3 align-top last:border-b-0 md:table-row md:p-0">
                <th role="rowheader" scope="row" className="block pb-1 font-bold [overflow-wrap:anywhere] md:table-cell md:p-3 md:px-4">
                  {loc(r.aspect)}
                </th>
                {PLATFORMS.map((p) => (
                  <td key={p} role="cell" className="block min-w-0 py-1 [overflow-wrap:anywhere] md:table-cell md:p-3 md:px-4">
                    {/* Column name shown in the stacked layout only; assistive technologies get it from the column header. */}
                    <span aria-hidden="true" className="eyebrow mb-1 block md:hidden">
                      {t(`platform.${p}`)}
                    </span>
                    {r.cells[p].map((c, i) => (
                      <ItemScope key={i} value={`${loc(r.aspect)}, ${t(`platform.${p}`)}`}>
                      <div className={i > 0 ? 'mt-3' : undefined}>
                        {c.kind && (
                          <span className="mb-1 block">
                            <Badge kind={c.kind}>{t(`badge.kind.${c.kind}`)}</Badge>
                          </span>
                        )}
                        <Value value={c.value} code={c.code} platform={p} />
                        <Refs refs={c.refs} platform={p} />
                      </div>
                      </ItemScope>
                    ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function Section({ id, title, suffix, children }) {
  return (
    <section aria-labelledby={id} className="mt-16">
      <h2 id={id} tabIndex={-1} className="text-3xl font-extrabold tracking-tight">
        {title}
        {suffix && <span className="font-semibold text-muted"> · {suffix}</span>}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  )
}

/** "? n items need review": a disclosure listing each item, linked to it. */
function ReviewList({ data }) {
  const { t, tn, loc } = useI18n()
  const { setPlatform } = usePlatform()
  const items = needsReviewItems(data)
  if (!items.length) return null
  const label = (it) => {
    const l = it.label
    if (l.section)
      return t('review.block', { section: t(`section.${l.section}`), platform: l.sr ? t(`sr.${l.sr}`) : t(`platform.${l.platform}`) })
    if (l.value) return t('review.threshold', { sc: l.sc, title: loc(l.title), value: loc(l.value) })
    if (l.sc) return `${l.sc} ${loc(l.title)}`
    return loc(l.title)
  }
  return (
    <details className="group mt-3">
      <summary className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-accent-edge bg-white px-3 text-sm font-bold text-ink max-w-full [overflow-wrap:anywhere]">
        <span aria-hidden="true">?</span>
        {tn('review.summary', items.length)}
        <UiIcon name="chevron" className="size-4 transition-transform group-open:rotate-90" strokeWidth={2.5} />
      </summary>
      <div className="card mt-2 max-w-3xl p-5 text-sm">
        <p className="text-muted">{t('review.intro')}</p>
        <ul className="mt-3 grid gap-1">
          {items.map((it, i) => (
            <li key={i}>
              <Link
                to={{ hash: `#${it.anchor}` }}
                onClick={() => it.platform && setPlatform(it.platform)}
                className="inline-flex min-h-11 max-w-full items-center font-semibold underline decoration-line-strong underline-offset-4 hover:decoration-ink"
              >
                {/* One flex item, so the label and the platform wrap together like normal text. */}
                <span className="min-w-0">
                  {label(it)}
                  {it.platform && !it.label.section && <span className="ml-1 font-normal text-muted">({t(`platform.${it.platform}`)})</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </details>
  )
}

/** exampleAnnouncement / onStateChange without an Observed value: show the matching case (Interpreted or not found). */
function announcementFor(block, field) {
  const event = { exampleAnnouncement: 'focus', onStateChange: 'state-change' }[field]
  if (!event || !isNotCovered(block[field])) return undefined
  const c = block.announcements?.find((a) => a.event === event)
  if (!c) return undefined
  return (
    <>
      <AnnouncementStatus c={c} />
      <div className="mt-2">
        <AnnouncementBody c={c} />
      </div>
    </>
  )
}

function Fields({ block, fields, anchor, view }) {
  const { t } = useI18n()
  const shown = fields.filter((f) => inView(block.audience?.[f], view))
  return (
    <div className="card p-4 sm:p-6">
      <dl>
        {shown.map((f) => (
          <FieldRow
            key={f}
            id={anchor(f)}
            label={t(`field.${f}`)}
            value={block[f]}
            refs={refsForField(block, f)}
            conflictIds={block.conflictFields?.[f]}
            summary={block.designSummary?.[f]}
            design={view === 'design'}
          >
            {announcementFor(block, f)}
          </FieldRow>
        ))}
      </dl>
      <Flags node={{ needsReview: block.needsReview }} refs={[]} />
    </div>
  )
}

function Criterion({ c, platform, view }) {
  const { t, loc } = useI18n()
  const tableId = useId()
  const design = view === 'design'
  const rows = (c.thresholds ?? []).filter((r) => (r.platform === 'all' || r.platform === platform) && inView(r.audience, view))
  return (
    <ItemScope value={`${c.sc} ${loc(c.title)}`}>
    <div className="card min-w-0 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 id={anchors.wcag(c.sc)} tabIndex={-1} className="min-w-0 text-xl font-extrabold [overflow-wrap:anywhere]">
          {getCriterion(c.sc) ? (
            // The criterion's general page (intent, benefits, mobile); this card keeps the component-specific text.
            <Link to={criterionPath(c.sc)} className="underline decoration-line-strong underline-offset-4 hover:decoration-ink">
              <span className="mr-1 text-muted">{c.sc}</span>{' '}
              {loc(c.title)}
            </Link>
          ) : (
            <>
              <span className="mr-1 text-muted">{c.sc}</span>{' '}
              {loc(c.title)}
            </>
          )}
        </h3>
        <Badge kind="level">{t('wcag.level', { level: c.level })}</Badge>
      </div>
      <DesignText
        className="mt-3"
        design={design}
        summary={c.designSummary}
        full={
          <>
            <p>{loc(c.mobileApplication)}</p>
            <Refs refs={c.refs} />
          </>
        }
      />
      <Flags node={c} />

      {rows.length > 0 && (
        /*
         * Below 640 px the table reflows into stacked rows (WCAG 1.4.10). Changing the display of table
         * elements drops their table semantics in some browsers (WebKit), so the native roles are restated:
         * a justified exception to the "no redundant roles" rule (CLAUDE.md §10).
         */
        <div className="relative mt-5 rounded-2xl border border-line">
          <table role="table" aria-labelledby={tableId} className="block w-full border-collapse text-left text-sm sm:table">
            <caption id={tableId} className="block px-3 pt-3 text-left font-bold sm:table-caption sm:px-4">
              {t('wcag.thresholds', { sc: c.sc, platform: t(`platform.${platform}`) })}
            </caption>
            <thead role="rowgroup" className="sr-only left-0 top-0 block sm:not-sr-only sm:table-header-group">
              <tr role="row" className="border-b border-line-strong">
                <th role="columnheader" scope="col" className="eyebrow p-3">
                  {t('wcag.col.kind')}
                </th>
                <th role="columnheader" scope="col" className="eyebrow p-3">
                  {t('wcag.col.value')}
                </th>
                <th role="columnheader" scope="col" className="eyebrow p-3">
                  {t('wcag.col.compared')}
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup" className="block sm:table-row-group">
              {rows.map((r, i) => (
                <tr
                  role="row"
                  key={i}
                  className={`block border-b border-line px-3 py-2 align-top last:border-b-0 sm:table-row sm:p-0 ${r.kind === 'wcag-requirement' ? 'bg-glow/50' : ''}`}
                >
                  <th role="rowheader" scope="row" className="block py-1 font-normal sm:table-cell sm:p-3">
                    <Badge kind={r.kind}>{t(`badge.kind.${r.kind}`)}</Badge>
                    <span className="mt-1 block text-xs text-muted">{t(`platform.${r.platform}`)}</span>
                  </th>
                  <td role="cell" className="block py-1 [overflow-wrap:anywhere] sm:table-cell sm:p-3">
                    <span aria-hidden="true" className="eyebrow mb-1 block sm:hidden">
                      {t('wcag.col.value')}
                    </span>
                    <ItemScope value={`${c.sc}, ${i + 1}`}>
                    <DesignText
                      design={design}
                      summary={r.designSummary}
                      full={
                        <>
                          {loc(r.value)}
                          {r.note && (
                            <span className="mt-1 block text-muted">
                              <span className="font-semibold text-ink">{t('label.note')}</span> {loc(r.note)}
                            </span>
                          )}
                          <Refs refs={r.refs} />
                        </>
                      }
                    />
                    <Flags node={r} />
                    </ItemScope>
                  </td>
                  <td role="cell" className="block py-1 sm:table-cell sm:p-3">
                    {r.comparedToWcag && (
                      <span aria-hidden="true" className="eyebrow mb-1 block sm:hidden">
                        {t('wcag.col.compared')}
                      </span>
                    )}
                    {r.comparedToWcag && <Badge kind={r.comparedToWcag}>{t(`badge.compared.${r.comparedToWcag}`)}</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
    </ItemScope>
  )
}
