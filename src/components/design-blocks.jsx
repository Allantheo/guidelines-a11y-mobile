import { useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { usePlatform, SCREEN_READER } from '../lib/platform.jsx'
import { anchors, doDont, forPlatform, observedAnnouncement, resolveEssential } from '../lib/components.js'
import { Flags, ContextLabel, ItemScope, Refs, Value } from './data-ui.jsx'
import { UiIcon } from './Icons.jsx'
import { AnnouncementBody, AnnouncementStatus, primaryCase } from './Announcements.jsx'

/*
 * Design-view blocks (CLAUDE.md §3). Every text shown comes from the data (designSummary, demo, mockup).
 * Illustrations are examples, never claims: they carry no numbers, wording or facts of their own.
 */

/* ---------- Do / don't illustrations (decorative, aria-hidden) ---------- */

const INK = '#14181F'
const MUTED = '#76818F'
const Pill = ({ x = 8, y = 16, w = 48, h = 16, fill = '#B5D3D5', bar = 20 }) => (
  <>
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={INK} strokeWidth="2" />
    <rect x={x + (w - bar) / 2} y={y + h / 2 - 1.5} width={bar} height="3" rx="1.5" fill={INK} />
  </>
)
const Bubble = ({ children, x = 30, y = 2 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M2 2h30a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H12l-5 5v-5H2a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="#fff" stroke={INK} strokeWidth="1.8" />
    {children}
  </g>
)
const ShareGlyph = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 1v9M2.5 4.5 6 1l3.5 3.5M1 8v4h10V8" />
  </g>
)

const ILLUSTRATIONS = {
  label: <Pill />,
  'icon-label': (
    <>
      <circle cx="16" cy="32" r="11" fill="#B5D3D5" stroke={INK} strokeWidth="2" />
      <ShareGlyph x={10} y={25} />
      <Bubble x={28} y={2}>
        <rect x="7" y="8" width="20" height="3" rx="1.5" fill={INK} />
      </Bubble>
    </>
  ),
  'touch-target': (
    <>
      <rect x="18" y="10" width="28" height="28" rx="6" fill="none" stroke={INK} strokeWidth="1.8" strokeDasharray="3 3" />
      <circle cx="32" cy="24" r="7" fill="#B5D3D5" stroke={INK} strokeWidth="2" />
    </>
  ),
  'label-with-role-word': (
    <>
      <Pill x={4} y={28} w={30} h={14} bar={14} />
      <Bubble x={24} y={2}>
        <rect x="5" y="8" width="10" height="3" rx="1.5" fill={INK} />
        <rect x="18" y="8" width="10" height="3" rx="1.5" fill={INK} />
      </Bubble>
    </>
  ),
  'icon-unlabeled': (
    <>
      <circle cx="16" cy="32" r="11" fill="#B5D3D5" stroke={INK} strokeWidth="2" />
      <ShareGlyph x={10} y={25} />
      <Bubble x={28} y={2}>
        <text x="17" y="14.5" textAnchor="middle" fontSize="12" fontWeight="800" fill={INK}>
          ?
        </text>
      </Bubble>
    </>
  ),
  'duplicate-labels': (
    <>
      <Pill x={6} y={6} w={52} h={14} />
      <Pill x={6} y={28} w={52} h={14} />
    </>
  ),
  'label-in-name': (
    <>
      <Pill x={4} y={28} w={30} h={14} bar={16} />
      <Bubble x={24} y={2}>
        <path d="M6 9.5h8M18 9.5h10" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 4" />
      </Bubble>
    </>
  ),
  'small-target': (
    <>
      <circle cx="32" cy="24" r="5" fill="#B5D3D5" stroke={INK} strokeWidth="2" />
      <rect x="25" y="17" width="14" height="14" rx="2" fill="none" stroke={MUTED} strokeWidth="1.5" />
    </>
  ),
  'color-only': (
    <>
      <rect x="4" y="16" width="26" height="16" rx="8" fill="#B5D3D5" stroke={INK} strokeWidth="2" />
      <rect x="34" y="16" width="26" height="16" rx="8" fill="#DDE3E9" stroke={INK} strokeWidth="2" />
    </>
  ),
}

function Illustration({ name }) {
  if (!ILLUSTRATIONS[name]) return null
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 64 48" className="h-12 w-16 shrink-0">
      {ILLUSTRATIONS[name]}
    </svg>
  )
}

/* ---------- Do / don't ---------- */

export function DoDontCard({ item, kind, n, id, compact = false, linkTo }) {
  const { t } = useI18n()
  const { platform } = usePlatform()
  const isDo = kind === 'do'
  const text = forPlatform(item.designSummary.text, platform)
  return (
    <ItemScope value={`${t(isDo ? 'doDont.do' : 'doDont.dont')}, ${n}`}>
    <li
      id={id}
      tabIndex={id ? -1 : undefined}
      className={`min-w-0 rounded-xl border ${isDo ? 'border-ok bg-ok-soft' : 'border-danger bg-danger-soft'} ${compact ? 'p-3' : 'p-4'}`}
    >
      <p className={`flex min-w-0 flex-wrap items-center gap-1.5 text-sm font-extrabold ${isDo ? 'text-ok' : 'text-danger'}`}>
        <span
          aria-hidden="true"
          className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full text-xs text-white ${isDo ? 'bg-ok' : 'bg-danger'}`}
        >
          {isDo ? '✓' : '✕'}
        </span>
        {t(isDo ? 'doDont.do' : 'doDont.dont')}
      </p>
      <div className="mt-2 flex flex-wrap items-start gap-3">
        {!compact && (
          <span className="rounded-xl bg-white p-1.5">
            <Illustration name={item.illustration} />
          </span>
        )}
        <div className="min-w-0 max-w-full flex-1 basis-[10rem] text-sm text-ink [overflow-wrap:anywhere]">
          {linkTo ? (
            <Link to={linkTo} className="underline decoration-line-strong underline-offset-4 hover:decoration-ink">
              <Value value={text} />
            </Link>
          ) : (
            <p>
              <Value value={text} />
            </p>
          )}
          {!compact && (
            <>
              <Flags node={item} />
              <details className="group mt-2">
                <summary className="inline-flex min-h-6 cursor-pointer items-center gap-1 text-xs font-semibold text-ink underline decoration-line-strong underline-offset-4">
                  <UiIcon name="chevron" className="size-3.5 transition-transform group-open:rotate-90" strokeWidth={2.5} />
                  <ContextLabel label={t('details')} />
                </summary>
                <div className="mt-2 rounded-xl bg-white p-3">
                  {isDo ? (
                    <>
                      <p className="eyebrow">{t('field.developer')}</p>
                      <p className="mt-1">
                        <Value value={item.developer} />
                      </p>
                    </>
                  ) : (
                    <p>
                      <Value value={item.text} />
                    </p>
                  )}
                  <Refs refs={item.refs} />
                </div>
              </details>
            </>
          )}
        </div>
      </div>
    </li>
    </ItemScope>
  )
}

export function DoDontGrid({ data, compact = false, limit, linkBase }) {
  const { platform } = usePlatform()
  const { dos, donts } = doDont(data, platform)
  const d = limit ? dos.slice(0, limit) : dos
  const n = limit ? donts.slice(0, limit) : donts
  return (
    <div className={`grid gap-3 ${compact ? '' : 'md:grid-cols-2'}`}>
      <ul className="grid min-w-0 content-start gap-3">
        {d.map((r, i) => (
          <DoDontCard
            key={r.id}
            item={r}
            n={i + 1}
            kind="do"
            compact={compact}
            id={compact ? undefined : anchors.do(r.id)}
            linkTo={linkBase ? `${linkBase}#${anchors.responsibility(r.id)}` : undefined}
          />
        ))}
      </ul>
      <ul className="grid min-w-0 content-start gap-3">
        {n.map((m, i) => (
          <DoDontCard
            key={m.id}
            item={m}
            n={i + 1}
            kind="dont"
            compact={compact}
            id={compact ? undefined : anchors.dont(m.id)}
            linkTo={linkBase ? `${linkBase}#${anchors.mistake(m.id)}` : undefined}
          />
        ))}
      </ul>
    </div>
  )
}

/* ---------- Essentials ---------- */

export function Essentials({ data, view, linkBase = '' }) {
  const { platform } = usePlatform()
  const items = (data.essentials ?? [])
    .map((p) => resolveEssential(data, p, view))
    .filter(Boolean)
    .filter((e) => !e.platforms || e.platforms.includes(platform))
    .filter((e) => forPlatform(e.item.designSummary?.text, platform))
  return (
    <ol className="grid gap-2">
      {items.map((e, i) => (
        <li key={e.anchor} className="flex min-w-0 flex-wrap gap-x-3 gap-y-1">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent text-on-accent text-xs font-extrabold"
          >
            {i + 1}
          </span>
          <Link
            to={`${linkBase}#${e.anchor}`}
            className="min-w-0 grow basis-[9rem] pt-0.5 font-semibold [overflow-wrap:anywhere] underline decoration-line-strong underline-offset-4 hover:decoration-ink"
          >
            <Value value={forPlatform(e.item.designSummary.text, platform)} />
          </Link>
        </li>
      ))}
    </ol>
  )
}

/* ---------- What the user hears ---------- */

export function HearsBubble({ data }) {
  const { t, loc } = useI18n()
  const { platform } = usePlatform()
  const sr = SCREEN_READER[platform]
  const block = data.screenReader[sr]
  const spoken = observedAnnouncement(block)
  // Observed always wins (CLAUDE.md §2): an Observed exampleAnnouncement, then the first focus case.
  const c = spoken ? null : primaryCase(block)
  return (
    <div className="flex flex-wrap items-start gap-4">
      <div className="inline-flex max-w-full items-center gap-3 rounded-xl border border-line-strong bg-white px-4 py-3 font-bold [overflow-wrap:anywhere]">
        <span className="inline-flex size-8 items-center justify-center rounded-lg bg-ink text-white">
          <UiIcon name="speaker" className="size-5" />
        </span>
        <span>{t(`sr.${sr}`)}</span>
      </div>
      <div className="min-w-0 flex-1 basis-64">
        {spoken ? (
          <>
            <AnnouncementStatus c={{ observed: true }} />
            <blockquote className="mt-2 rounded-2xl rounded-tl-sm border border-line bg-white p-4 text-lg font-semibold">
              <Value value={spoken} />
            </blockquote>
          </>
        ) : c && (c.observed || c.interpreted) ? (
          <>
            <p className="text-sm font-bold">{loc(c.case)}</p>
            <div className="mt-1">
              <AnnouncementStatus c={c} />
            </div>
            <div className="mt-2">
              <ItemScope value={t('section.hears')}>
                <AnnouncementBody c={c} large />
              </ItemScope>
            </div>
          </>
        ) : (
          <>
            <span className="rounded-md border border-line-strong bg-cream px-2 py-0.5 text-sm text-ink">
              {t('hears.notTested')}
            </span>
            <p className="pt-2 text-muted">{t('hears.notTestedText')}</p>
          </>
        )}
      </div>
    </div>
  )
}

/* ---------- Live demo (web simulation) ---------- */

export function TryIt({ demo }) {
  const { t, loc } = useI18n()
  const [count, setCount] = useState(0)
  const buttonRef = useRef(null)
  const [infoOpen, setInfoOpen] = useState(false)
  const infoId = useId()
  if (demo?.type !== 'button') return null
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-cream px-4 py-3 text-sm sm:px-6">
        <span className="rounded-md border border-line-strong bg-white px-2 py-0.5 text-xs font-bold">
          {t('try.badge')}
        </span>
        {/* Disclosure: the panel stays in the DOM order right after its button. */}
        <button
          type="button"
          aria-expanded={infoOpen}
          aria-controls={infoId}
          onClick={() => setInfoOpen((o) => !o)}
          className="inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-full px-2 text-sm font-bold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink [overflow-wrap:anywhere]"
        >
          <UiIcon name="help" className="size-4 shrink-0" />
          {t('try.info')}
          <UiIcon name="chevron" className={`size-3.5 shrink-0 motion-safe:transition-transform ${infoOpen ? 'rotate-90' : ''}`} strokeWidth={2.5} />
        </button>
        <p id={infoId} hidden={!infoOpen} className="w-full text-muted">
          {t('try.note')}
        </p>
      </div>
      <div className="flex flex-col items-center gap-4 px-4 py-10 sm:px-6">
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setCount((c) => c + 1)}
          className="min-h-12 max-w-full rounded-xl bg-accent px-5 py-1 text-lg font-bold text-on-accent [overflow-wrap:anywhere] sm:px-8 hover:bg-accent-hover motion-safe:transition-transform motion-safe:active:translate-y-1 motion-safe:active:shadow-none"
        >
          {loc(demo.label)}
        </button>
        <output aria-live="polite" className="min-h-6 text-center font-semibold">
          {count === 0 ? loc(demo.idle) : loc(demo.done).replace('{n}', count)}
        </output>
        {count > 0 && (
          <button
            type="button"
            onClick={() => {
              setCount(0)
              buttonRef.current?.focus()
            }}
            className="inline-flex min-h-11 items-center px-3 text-sm font-bold text-ink underline"
          >
            {t('try.reset')}
          </button>
        )}
      </div>
    </div>
  )
}
