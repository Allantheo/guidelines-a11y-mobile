import { useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { usePlatform } from '../lib/platform.jsx'
import { anchors, forPlatform, inView } from '../lib/components.js'
import { Badge, DesignText, Flags, ContextLabel, ItemScope, Refs, Segmented, Value } from './data-ui.jsx'
import { UiIcon } from './Icons.jsx'

/*
 * Interactive annotated example, two layers (CLAUDE.md §5):
 * - Focus order: numbered circles on every element that receives screen reader focus, in reading order;
 * - Properties: tags (glyph + type text, no number) placed on the edge of the element they describe.
 * The phone screen's drawings and texts are example content (aria-hidden); markers are real buttons,
 * inside each element's wrapper, so their DOM order follows the reading order of the screen.
 * Colours: white text on each tag colour is >= 7:1; each is >= 3:1 against white and cream.
 */
export const ANNOTATION_STYLE = {
  label: { color: '#5B21B6', glyph: 'Aa' },
  'touch-target': { color: '#9A3412', glyph: '⬚' },
  role: { color: '#115E59', glyph: '</>' },
  state: { color: '#9D174D', glyph: '◐' },
  hint: { color: '#1E3A8A', glyph: 'i' },
  value: { color: '#374151', glyph: '#' },
  'focus-order': { color: '#14181F', glyph: '→' },
  grouping: { color: '#374151', glyph: '▣' },
  heading: { color: '#374151', glyph: 'H' },
  'live-region': { color: '#374151', glyph: '◉' },
  'custom-action': { color: '#374151', glyph: '⋯' },
}

export default function AnnotatedMockup({ example, view }) {
  const { t, tn, loc } = useI18n()
  const { platform } = usePlatform()
  const [layer, setLayer] = useState('focus')
  const [active, setActive] = useState(null) // "stop:<n>" or "prop:<id>"
  const [announce, setAnnounce] = useState('')
  const phoneRef = useRef(null)
  const fo = example.focusOrder
  const focusAvailable = Boolean(fo) && inView(fo.audience, view)
  const props = example.annotations.filter((a) => inView(a.audience, view))
  const layers = [...(focusAvailable ? ['focus'] : []), ...(props.length ? ['properties'] : []), ...(focusAvailable && props.length ? ['both'] : [])]
  const current = layers.includes(layer) ? layer : layers[0]
  if (!current) return null
  const showFocus = focusAvailable && (current === 'focus' || current === 'both')
  const showProps = props.length > 0 && (current === 'properties' || current === 'both')
  const design = view === 'design'
  const typeLabel = (a) => t(`ann.type.${a.type}`)

  const select = (key, from) => {
    setActive(key)
    const [kind, id] = key.split(':')
    const target =
      from === 'marker'
        ? document.getElementById(kind === 'stop' ? anchors.focusStop(id) : anchors.annotation(id))
        : phoneRef.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  }
  const changeLayer = (l) => {
    setLayer(l)
    const n = (l !== 'properties' ? fo.stops.length : 0) + (l !== 'focus' ? props.length : 0)
    setAnnounce(tn('layer.announce', n, { layer: t(`layer.${l}`) }))
  }

  /** Focus number of one mockup element: a circle outside the element, at its top-left corner. */
  const circle = (element) => {
    const stop = showFocus ? fo.stops.find((s) => s.element === element) : null
    return stop ? <FocusCircle stop={stop} active={active === `stop:${stop.n}`} onSelect={() => select(`stop:${stop.n}`, 'marker')} /> : null
  }
  /** Property tags of one element, as a compact cluster (rendered by El on the element's bottom-right corner). */
  const tags = (element) => {
    const list = showProps ? props.filter((a) => a.anchor === element) : []
    if (!list.length) return null
    return list.map((a) => (
      <PropertyTag key={a.id} a={a} label={typeLabel(a)} active={active === `prop:${a.id}`} onSelect={() => select(`prop:${a.id}`, 'marker')} />
    ))
  }

  const mk = example.mockup
  return (
    <div>
      <p className="max-w-3xl text-muted">{loc(example.description)}</p>
      {layers.length > 1 && (
        <Segmented
          className="mt-5 max-w-xl"
          legend={t('layer.legend')}
          value={current}
          onChange={changeLayer}
          cols="grid-cols-1 sm:grid-cols-3"
          options={layers.map((l) => ({ value: l, label: t(`layer.${l}`) }))}
        />
      )}
      <output aria-live="polite" className="sr-only">
        {announce}
      </output>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
        {/* Phone. The side gutters (--gut: 2.25rem, narrower on small screens) hold the focus circles, so they never cover the screen's content. */}
        <figure ref={phoneRef} className="mx-auto w-full min-w-0 max-w-[22rem] lg:sticky lg:top-24">
          <figcaption className="sr-only">{t('example.screen')}</figcaption>
          <div className="flex min-h-[36rem] flex-col rounded-[2.25rem] border border-line-strong bg-white px-[var(--gut)] pt-4 [--gut:min(2.25rem,6vw)] shadow-[0_20px_40px_-20px_rgb(20_24_31/0.3)]">
            <div aria-hidden="true" className="mx-auto h-3 w-20 max-w-full rounded-full bg-ink" />
            <div className="mt-4 flex items-start justify-between">
              <El marker={circle('back')} tags={tags('back')}>
                <span aria-hidden="true" className="inline-flex size-11 items-center justify-center">
                  <UiIcon name="back" className="size-6" />
                </span>
              </El>
              <El marker={circle('share')} tags={tags('share')}>
                <span aria-hidden="true" className="inline-flex size-11 items-center justify-center rounded-xl border border-line-strong bg-white">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 13v7h14v-7" />
                  </svg>
                </span>
              </El>
            </div>
            <El block className="mt-4" marker={circle('image')} tags={tags('image')}>
              <span aria-hidden="true" className="flex h-36 w-full items-center justify-center rounded-3xl bg-tile-content">
                <svg viewBox="0 0 64 64" className="size-24" fill="#fff" stroke="#14181F" strokeWidth="2.5" strokeLinejoin="round">
                  <path d="M22 8h20l14 10-6 10-6-4v32H20V24l-6 4-6-10z" />
                  <path d="M26 8c2 5 10 5 12 0" fill="none" />
                </svg>
              </span>
            </El>
            <El className="mt-5 self-start" marker={circle('title')} tags={tags('title')}>
              <span aria-hidden="true" className="text-lg font-extrabold leading-7">
                {loc(mk.product)}
              </span>
            </El>
            <El className="mt-1 self-start" marker={circle('price')} tags={tags('price')}>
              <span aria-hidden="true" className="font-semibold leading-7 text-muted">
                {loc(mk.price)}
              </span>
            </El>
            <El className="mt-4 self-start" marker={circle('size-label')} tags={tags('size-label')}>
              <span aria-hidden="true" className="text-sm font-bold leading-7">
                {loc(mk.sizeLabel)}
              </span>
            </El>
            {/* gap-10 (2.5rem) leaves room for each focus circle (1.5rem + 0.25rem) between two size buttons. */}
            <div className="mt-2 flex flex-wrap items-start gap-x-10 gap-y-3 pl-0.5">
              {mk.sizes.map((s) => (
                <El key={s} marker={circle(`size-${s.toLowerCase()}`)} tags={tags(`size-${s.toLowerCase()}`)}>
                  <span aria-hidden="true" className="inline-flex size-11 items-center justify-center rounded-xl border border-line-strong text-sm font-bold">
                    {s}
                  </span>
                </El>
              ))}
            </div>
            <div className="min-h-8 flex-1" />
            {/* Bottom bar: full-width "Add to Cart" button, as on a real product page (shown disabled: no size chosen). */}
            <div className="mx-[calc(var(--gut)*-1)] rounded-b-[2.3rem] border-t border-line bg-white px-[var(--gut)] pb-6 pt-4">
              <El block marker={circle('add-to-cart')} tags={tags('add-to-cart')}>
                <span aria-hidden="true" className="flex min-h-12 w-full items-center justify-center rounded-2xl bg-line font-extrabold text-muted">
                  {loc(mk.addToCart)}
                </span>
              </El>
            </div>
          </div>
        </figure>

        {/* Legend: follows the active layer */}
        <div className="min-w-0 space-y-8">
          {showFocus && (
            <div>
              <h3 className="text-xl font-extrabold">
                {t('layer.focus')} <span className="font-semibold text-muted">· {t(`platform.${platform}`)}</span>
              </h3>
              <div className="card mt-3 p-5">
                <ItemScope value={t('layer.focus')}>
                <DesignText
                  design={design}
                  summary={fo.designSummary}
                  full={
                    <>
                      <p>
                        <Value value={fo.spec} />
                      </p>
                      <Refs refs={fo.refs} />
                    </>
                  }
                />
                <Flags node={fo} />
                </ItemScope>
              </div>
              <ol className="mt-3 grid gap-2">
                {fo.stops.map((s) => {
                  const on = active === `stop:${s.n}`
                  return (
                    <li
                      key={s.n}
                      id={anchors.focusStop(s.n)}
                      tabIndex={-1}
                      className={`card flex flex-wrap items-center gap-3 px-4 py-3 ${on ? 'border-2 border-accent-edge shadow-[0_0_0_4px_var(--color-accent-soft)]' : ''}`}
                    >
                      <span
                        aria-hidden="true"
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-ink text-sm font-extrabold text-white"
                      >
                        {s.n}
                      </span>
                      <span className="min-w-0 flex-1 basis-[8rem]">
                        <span className="sr-only">{t('example.stop', { n: s.n, target: '' })}</span>
                        <span className="font-bold">{loc(s.target)}</span>
                        <span id={`stop-desc-${s.n}`} className="block text-sm text-muted">
                          {t(`example.kind.${s.kind}`)}
                          {s.decision && (
                            <>
                              {' — '}
                              {loc(s.decision)}
                            </>
                          )}
                        </span>
                        {s.decision && (
                          <span className="mt-1 inline-block">
                            <Badge kind="level">{t('example.ownerDecision')}</Badge>
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => select(`stop:${s.n}`, 'card')}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-strong bg-white px-3 text-sm font-bold hover:border-ink aria-pressed:border-2 aria-pressed:border-accent-edge aria-pressed:bg-accent aria-pressed:text-on-accent"
                      >
                        <UiIcon name="focus" className="size-4" />
                        <span className="sr-only">{t('example.showStop', { n: s.n })}</span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </div>
          )}

          {showProps && (
            <div>
              <h3 className="text-xl font-extrabold">
                {t('layer.properties')} <span className="font-semibold text-muted">· {t(`platform.${platform}`)}</span>
              </h3>
              <ul className="mt-3 grid gap-3">
                {props.map((a, i) => {
                  const st = ANNOTATION_STYLE[a.type] ?? ANNOTATION_STYLE.value
                  const on = active === `prop:${a.id}`
                  const shownText = design && a.designSummary ? a.designSummary.text : a.spec
                  return (
                    <ItemScope key={a.id} value={`${t('layer.properties')}, ${i + 1}`}>
                    <li
                      id={anchors.annotation(a.id)}
                      tabIndex={-1}
                      className={`card p-5 ${on ? 'border-2 border-accent-edge shadow-[0_0_0_4px_var(--color-accent-soft)]' : ''}`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-sm font-extrabold text-white"
                          style={{ backgroundColor: st.color }}
                        >
                          <span aria-hidden="true">{st.glyph}</span>
                          {typeLabel(a)}
                        </span>
                        <span className="text-sm font-semibold">
                          <span className="sr-only">{t('example.target')} </span>
                          {loc(a.target)}
                        </span>
                      </div>
                      <p id={`ann-spec-${a.id}`} className="mt-3">
                        <Value value={forPlatform(shownText, platform)} />
                      </p>
                      {design && a.designSummary ? (
                        <details className="group mt-2">
                          <summary className="inline-flex min-h-6 cursor-pointer items-center gap-1 text-xs font-semibold text-muted underline decoration-line-strong underline-offset-4 hover:text-ink max-w-full [overflow-wrap:anywhere]">
                            <UiIcon name="chevron" className="size-3.5 transition-transform group-open:rotate-90" strokeWidth={2.5} />
                            <ContextLabel label={t('details')} />
                          </summary>
                          <div className="mt-2 rounded-2xl border border-line bg-white p-3 text-sm">
                            <p>
                              <Value value={a.spec} />
                            </p>
                            <Impl a={a} platform={platform} />
                            <Refs refs={a.refs} />
                          </div>
                        </details>
                      ) : (
                        <>
                          <Impl a={a} platform={platform} />
                          <Refs refs={a.refs} />
                        </>
                      )}
                      <Flags node={a} />
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => select(`prop:${a.id}`, 'card')}
                        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-strong bg-white px-4 text-sm font-bold hover:border-ink aria-pressed:border-2 aria-pressed:border-accent-edge aria-pressed:bg-accent aria-pressed:text-on-accent"
                      >
                        <UiIcon name="focus" className="size-4" />
                        {/* Visible text starts the accessible name (WCAG 2.5.3 Label in Name). */}
                        {t('example.showOnScreen')}
                        <span className="sr-only">{t('example.showPropSuffix', { type: typeLabel(a), target: loc(a.target) })}</span>
                      </button>
                    </li>
                    </ItemScope>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * One mockup element. The focus circle is positioned against the element itself (outside, top-left corner);
 * the property tags form a compact cluster that overlaps the element's bottom-right edge and wraps,
 * staying attached to the element at every width (it takes layout space, so it never covers other content).
 * `block` makes the element fill the row (product photo, bottom "Add to Cart" button).
 */
function El({ children, marker, tags, block = false, className = '' }) {
  return (
    <span className={`relative flex max-w-full flex-col items-end ${block ? 'w-full' : 'w-fit'} ${className}`}>
      <span className={`relative ${block ? 'flex w-full' : 'inline-flex'}`}>
        {children}
        {marker}
      </span>
      {tags && <span className="relative z-20 -mt-2.5 mr-1 flex max-w-[min(15rem,100%)] flex-wrap justify-end gap-1">{tags}</span>}
    </span>
  )
}

function FocusCircle({ stop, active, onSelect }) {
  const { t, loc } = useI18n()
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-describedby={`stop-desc-${stop.n}`}
      onClick={onSelect}
      className={`absolute right-full top-0 z-30 mr-1 inline-flex size-6 items-center justify-center rounded-md bg-ink text-xs font-extrabold text-white shadow-md motion-safe:transition-transform ${active ? 'ring-2 ring-accent-edge ring-offset-1 ring-offset-white' : ''}`}
    >
      <span aria-hidden="true">{stop.n}</span>
      <span className="sr-only">{t('example.stop', { n: stop.n, target: loc(stop.target) })}</span>
    </button>
  )
}

function PropertyTag({ a, label, active, onSelect }) {
  const { t, loc } = useI18n()
  const st = ANNOTATION_STYLE[a.type] ?? ANNOTATION_STYLE.value
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-describedby={`ann-spec-${a.id}`}
      onClick={onSelect}
      className={`inline-flex min-h-6 max-w-full items-center gap-1 rounded-md border-2 border-white px-1.5 py-px text-left text-[0.7rem] font-extrabold leading-tight [overflow-wrap:anywhere] text-white shadow-md motion-safe:transition-transform ${active ? 'ring-2 ring-accent-edge ring-offset-1 ring-offset-white' : ''}`}
      style={{ backgroundColor: st.color }}
    >
      <span aria-hidden="true">{st.glyph}</span>
      <span aria-hidden="true">{label}</span>
      <span className="sr-only">{t('example.prop', { type: label, target: loc(a.target) })}</span>
    </button>
  )
}

function Impl({ a, platform }) {
  const { t } = useI18n()
  return (
    <div className="mt-3 text-sm">
      <p className="eyebrow">{t('example.impl', { platform: t(`platform.${platform}`) })}</p>
      <p className="mt-1">
        <Value value={a[platform]} code />
      </p>
    </div>
  )
}
