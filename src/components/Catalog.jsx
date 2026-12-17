import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { catalogItems, categories, categoryLabel, lastUpdated, publishedItems } from '../lib/components.js'
import { ComponentIcon, UiIcon } from './Icons.jsx'
import { releasePointerFocus } from '../lib/focus.js'

const TILE = {
  actions: 'bg-tile-actions',
  forms: 'bg-tile-forms',
  navigation: 'bg-tile-navigation',
  selection: 'bg-tile-selection',
  feedback: 'bg-tile-feedback',
  content: 'bg-tile-content',
}
export const tileClass = (category) => TILE[category] ?? 'bg-cream'

export function formatDate(iso, lang) {
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(`${iso}T00:00:00`),
  )
}

/** Platforms a published component documents (from its data). */
const platformsOf = (data) => ['ios', 'android'].filter((p) => data?.navigationFocus?.[p])

/*
 * Catalog: side menu (search, categories, help) + a grid of tiles. DOM order = reading order on every
 * screen size: menu, then grid. The help card sits in the menu from md up, and below the grid on mobile
 * (two copies, only one rendered at a time via display, so there is never a duplicate in the a11y tree).
 */
export default function Catalog() {
  const { t, tn, loc, lang } = useI18n()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const searchId = useId()
  const catId = useId()
  const chipsId = useId()
  const chipsRef = useRef(null)
  // Mobile: the category row scrolls horizontally; "Show all" wraps it so every category is reachable
  // without a swipe. Focus stays on the toggle button (no focus move).
  const [showAll, setShowAll] = useState(false)
  // Back to the scrolling row: bring the selected category into view (scrolls the row only, not the page).
  useEffect(() => {
    const ul = chipsRef.current
    if (showAll || !ul) return
    const chip = ul.querySelector('input:checked')?.closest('li')
    if (chip) ul.scrollLeft = Math.max(0, chip.offsetLeft - ul.offsetLeft - 16)
  }, [showAll, category])
  const updated = lastUpdated()

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(lang)
    return catalogItems.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (!q) return true
      const hay = [loc(item.name), item.data ? loc(item.data.overview.description) : '', loc(categoryLabel(item.category))]
        .join(' ')
        .toLocaleLowerCase(lang)
      return hay.includes(q)
    })
  }, [query, category, lang, loc])

  return (
    <section aria-labelledby="catalog-title" className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 border-b border-line pb-6">
        <h2 id="catalog-title" className="flex items-baseline gap-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
          <span aria-hidden="true" className="text-sm font-bold text-muted">{t('catalog.number')}</span>
          {t('catalog.title')}
        </h2>
        <p className="text-sm text-muted">
          {tn('catalog.published', publishedItems.length)} · {tn('catalog.planned', catalogItems.length - publishedItems.length)}
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-[min(14rem,32vw)_minmax(0,1fr)] lg:grid-cols-[min(15rem,26vw)_minmax(0,1fr)]">
        {/* Side menu */}
        <div className="min-w-0">
          <label htmlFor={searchId} className="sr-only">
            {t('catalog.search')}
          </label>
          <div className="relative">
            <UiIcon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('catalog.searchPlaceholder')}
              className="min-h-12 w-full rounded-xl border border-line-strong bg-white py-2 pl-11 pr-4 text-base placeholder:text-muted"
            />
          </div>

          {/*
            VoiceOver on iOS reads a legend or a label's text as stops of their own. So the visible texts are
            aria-hidden and give the names through aria-labelledby (which reads hidden text): the group is named
            "Catégories", and each chip is one stop with its name, count and radio state.
          */}
          <fieldset aria-labelledby={`${catId}-legend`} className="mt-6 min-w-0">
            {/* Legend and toggle share one line: a floated legend is laid out like a normal box. */}
            <legend id={`${catId}-legend`} aria-hidden="true" className="eyebrow float-left mb-1 flex min-h-11 items-center normal-case md:mb-3 md:min-h-0">{t('catalog.categories')}</legend>
            {/* Mobile only: from md up the categories are already a vertical list. */}
            <button
              type="button"
              aria-expanded={showAll}
              aria-controls={chipsId}
              onClick={(e) => {
                setShowAll((v) => !v)
                releasePointerFocus(e)
              }}
              className="float-right mb-1 inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink md:hidden"
            >
              {t(showAll ? 'catalog.showLess' : 'catalog.showAll')}
              <UiIcon name="chevron" className={`size-4 ${showAll ? '-rotate-90' : 'rotate-90'}`} strokeWidth={2.5} />
            </button>
            <ul
              id={chipsId}
              ref={chipsRef}
              className={`clear-both flex gap-2 md:mx-0 md:flex-col md:gap-1 md:overflow-visible md:px-0 md:pb-0 ${
                showAll ? 'flex-wrap motion-safe:animate-chips-in' : '-mx-4 overflow-x-auto px-4 pb-2'
              }`}
            >
              {[{ id: 'all', label: null }, ...categories].map((c) => {
                const inCat = c.id === 'all' ? catalogItems : catalogItems.filter((i) => i.category === c.id)
                const documented = inCat.filter((i) => i.data).length
                return (
                  <li key={c.id} className="min-w-0 max-w-full shrink-0">
                    <label htmlFor={`${catId}-${c.id}`} className="relative flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-xl border border-line-strong bg-white px-4 text-sm font-semibold text-ink hover:border-ink has-checked:border-accent-edge has-checked:bg-accent has-checked:text-on-accent has-checked:font-extrabold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus md:border-transparent md:bg-transparent md:hover:bg-white">
                      {/* The invisible radio covers its whole label (touch exploration, screen reader focus frame). */}
                      {/* No value attribute: the category key must never surface as the name. */}
                      <input
                        id={`${catId}-${c.id}`}
                        type="radio"
                        name="catalog-category"
                        aria-labelledby={`${catId}-${c.id}-name ${catId}-${c.id}-count`}
                        checked={category === c.id}
                        onChange={() => setCategory(c.id)}
                        className="peer absolute -inset-px m-0 cursor-pointer appearance-none opacity-0"
                      />
                      <UiIcon name="check" className="hidden size-4 peer-checked:block" strokeWidth={3} />
                      <span id={`${catId}-${c.id}-name`} aria-hidden="true" className={`min-w-0 flex-1 [overflow-wrap:anywhere] ${showAll ? '' : 'whitespace-nowrap'}`}>
                        {c.id === 'all' ? t('catalog.all') : loc(c.label)}
                      </span>
                      <span aria-hidden="true" className="rounded-md bg-white px-1.5 text-xs font-bold text-ink">
                        {documented}/{inCat.length}
                      </span>
                      <span id={`${catId}-${c.id}-count`} aria-hidden="true" className="sr-only">
                        , {tn('catalog.docCount', documented, { total: inCat.length })}
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </fieldset>

          <HelpCard className="mt-8 hidden md:block" />
        </div>

        {/* Tiles */}
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <output aria-live="polite" className="font-bold">
              {tn('catalog.count', visible.length)}
            </output>
            {updated && <p className="text-muted">{t('catalog.updated', { date: formatDate(updated, lang) })}</p>}
          </div>
          {visible.length === 0 ? (
            <p className="card p-6 text-muted">{t('catalog.empty')}</p>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-4">
              {visible.map((item) => (item.data ? <Tile key={item.id} item={item} /> : <ComingSoon key={item.id} item={item} />))}
            </ul>
          )}
          <HelpCard className="mt-8 md:hidden" />
        </div>
      </div>
    </section>
  )
}

/** One action, so the whole card is the link (one focus stop, heading inside it); the complementary landmark is named by its title. */
function HelpCard({ className }) {
  const { t } = useI18n()
  const id = useId()
  return (
    <aside aria-labelledby={id} className={className}>
      <Link to="/about" className="card group block p-5 no-underline hover:border-ink">
        <span aria-hidden="true" className="inline-flex size-8 items-center justify-center rounded-lg bg-accent text-on-accent">
          <UiIcon name="help" className="size-5" />
        </span>
        <h3 id={id} className="mt-3 font-extrabold">
          {t('catalog.help.title')}
        </h3>
        <span className="mt-1 block text-sm text-muted">{t('catalog.help.text')}</span>
        <span className="mt-3 flex max-w-full items-center gap-1 text-sm font-bold underline [overflow-wrap:anywhere] group-hover:decoration-2">
          {t('catalog.help.link')}
          <UiIcon name="arrow" className="size-4 shrink-0" />
        </span>
      </Link>
    </aside>
  )
}

function TileBody({ item }) {
  const { t, tn, loc } = useI18n()
  const d = item.data
  return (
    <>
      <span aria-hidden="true" className={`inline-flex size-12 shrink-0 items-center justify-center rounded-xl text-accent ${tileClass(item.category)}`}>
        <ComponentIcon name={item.icon} />
      </span>
      <span className="flex min-w-0 flex-1 basis-[9rem] flex-col">
        <span className="pr-8 text-lg font-extrabold leading-tight">{loc(item.name)}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <span className="eyebrow max-w-full rounded-md border border-line bg-cream px-2 py-0.5 text-xs [overflow-wrap:anywhere]">
            {loc(categoryLabel(item.category))}
          </span>
          {!d && (
            <span className="eyebrow rounded-md border border-line-strong bg-white px-2 py-0.5 text-xs text-ink">
              {t('catalog.comingSoon')}
            </span>
          )}
        </span>
        <span className="mt-2 block text-sm text-muted">{d ? loc(d.overview.tagline ?? d.overview.description) : t('catalog.notYet')}</span>
        {d && (
          <span className="mt-auto flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1.5 pr-12 pt-3 text-xs font-semibold text-muted">
            <span>{tn('catalog.criteria', d.wcag.length)}</span>
            <span className="flex flex-wrap gap-1">
              {platformsOf(d).map((p) => (
                <span key={p} className="rounded-md border border-line bg-cream px-1.5 py-0.5 font-bold text-ink">
                  {t(`platform.${p}`)}
                </span>
              ))}
            </span>
          </span>
        )}
      </span>
      <span aria-hidden="true" className="absolute right-5 top-4 text-xs font-bold text-muted">
        {String(item.index).padStart(2, '0')}
      </span>
    </>
  )
}

/** A published component: the whole tile is one link (one accessible name, nothing nested). */
function Tile({ item }) {
  return (
    <li className="flex">
      <Link
        to={`/components/${item.id}`}
        className="card group relative flex w-full flex-wrap gap-4 p-5 pb-6 no-underline hover:border-ink"
      >
        <TileBody item={item} />
        <span
          aria-hidden="true"
          className="absolute bottom-4 right-4 inline-flex size-9 items-center justify-center rounded-lg border border-line-strong bg-white group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent"
        >
          <UiIcon name="arrow" className="size-4" />
        </span>
      </Link>
    </li>
  )
}

/** Not written yet: visible, not interactive, clearly marked. */
function ComingSoon({ item }) {
  return (
    <li className="relative flex flex-wrap gap-4 rounded-[0.875rem] border border-line bg-white/50 p-5">
      <TileBody item={item} />
    </li>
  )
}
