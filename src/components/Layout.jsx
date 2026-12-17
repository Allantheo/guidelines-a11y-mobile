import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { LANG_KEY, pathInLang, useI18n } from '../i18n/I18nProvider.jsx'
import { useHashTarget } from '../lib/useHashTarget.js'
import { FOCUS_AFTER_SWITCH } from '../lib/usePage.js'
import { releasePointerFocus } from '../lib/focus.js'
import { UiIcon } from './Icons.jsx'

export default function Layout() {
  const { t, lang } = useI18n()
  const { pathname } = useLocation()
  const other = lang === 'en' ? 'fr' : 'en'
  useHashTarget()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)
  const headerRef = useRef(null)
  const [stuck, setStuck] = useState(true)
  /*
   * The header is sticky while it fits on one row. When large text makes it wrap (taller than 5rem),
   * it scrolls away with the page so it never covers a large part of a small screen.
   * Its real height feeds --header-h, used by scroll-padding-top (anchors, focus: WCAG 2.4.11).
   */
  useLayoutEffect(() => {
    const el = headerRef.current
    if (!el) return
    const update = () => {
      const rowEl = el.firstElementChild
      /*
       * Fit the one-row mobile header without ever clipping a control (large text, narrow screens):
       * 1. hide the site name text (the link's aria-label keeps it), 2. tighten the buttons,
       * 3. as a last resort, let the row wrap. Same steps from md up (inline navigation instead of "Menu").
       */
      const steps = ['hideName', 'compact', 'wrap']
      for (const s of steps) delete el.dataset[s]
      if (rowEl) {
        for (const s of steps) {
          if (rowEl.scrollWidth <= rowEl.clientWidth) break
          el.dataset[s] = ''
        }
      }
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      const row = rowEl?.getBoundingClientRect().height ?? 0
      const fits = row <= 5 * rem
      setStuck(fits)
      document.documentElement.style.setProperty('--header-h', fits ? `${Math.ceil(el.getBoundingClientRect().height)}px` : '0px')
    }
    update()
    // Re-fit when the viewport changes or the text size changes (the logo box is sized in rem).
    const ro = new ResizeObserver(update)
    ro.observe(document.documentElement)
    ro.observe(el.querySelector('[data-logo]'))
    return () => ro.disconnect()
  }, [lang])
  // The mobile menu closes on navigation; Escape closes it and returns focus to its button.
  useEffect(() => setMenuOpen(false), [pathname])
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  // "Glossary" stays hidden until sourced glossary content exists.
  const items = [
    { to: '/', label: t('nav.components'), active: pathname === '/' || pathname.startsWith('/components/') },
    { to: '/wcag', label: t('nav.wcag'), active: pathname.startsWith('/wcag') },
    { to: '/about', label: t('nav.about'), active: pathname.startsWith('/about') },
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-5 focus:py-3 focus:font-bold focus:shadow-lg"
      >
        {t('nav.skip')}
      </a>

      {/* Preliminary release notice: a labelled region (no heading before the <h1>, CLAUDE.md §10), not a modal, not dismissible. */}
      <section aria-labelledby="prelim-label" className="border-b border-line bg-glow">
        <p className="mx-auto max-w-7xl px-4 py-2 text-sm text-ink sm:px-6 lg:px-8">
          <strong id="prelim-label" className="font-extrabold">
            {t('prelim.label')}
          </strong>
          <span aria-hidden="true"> · </span>
          <span>{t('prelim.text')}</span>
        </p>
      </section>

      {/*
        Sticky header, one row at every width (about 56 px on mobile). Below 768 px the main navigation
        collapses behind a "Menu" disclosure button; the nav landmark is always present.
      */}
      <header ref={headerRef} className={`group/header ${stuck ? 'sticky top-0' : 'relative'} z-40 border-b border-line bg-white/95 backdrop-blur`}>
        <div className="mx-auto flex max-w-7xl items-center gap-1.5 px-4 py-1.5 group-data-[wrap]/header:flex-wrap group-data-[compact]/header:gap-1 sm:px-6 md:gap-x-4 md:py-0 lg:px-8">
          {/* Name from aria-label (it starts with the visible site name, 2.5.3); when the name is hidden to fit, the link shrinks to the logo. */}
          <Link to="/" aria-label={t('nav.home')} className="mr-auto inline-flex min-h-11 min-w-11 max-w-full shrink-0 items-center gap-2 md:grow md:basis-0 text-sm font-extrabold no-underline">
            <span data-logo aria-hidden="true" className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent text-xs text-on-accent">
              ✦
            </span>
            <span aria-hidden="true" className="min-w-0 [overflow-wrap:anywhere] group-data-[hide-name]/header:hidden">
              {t('site.name')}
            </span>
          </Link>
          <nav aria-label={t('nav.main')} className="order-last shrink-0 md:order-none">
            <button
              ref={menuButton}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="main-menu"
              onClick={(e) => {
                setMenuOpen((o) => !o)
                releasePointerFocus(e)
              }}
              className="inline-flex min-h-11 max-w-full shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-line-strong px-2.5 text-sm font-bold hover:border-ink group-data-[compact]/header:gap-1 group-data-[compact]/header:px-1.5 md:hidden"
            >
              <UiIcon name={menuOpen ? 'close' : 'menu'} className="size-5" strokeWidth={2.2} />
              {t('nav.menu')}
            </button>
            <ul
              id="main-menu"
              className={`${menuOpen ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col border-b border-line bg-white px-4 pb-3 shadow-[0_12px_24px_-16px_rgb(20_24_31/0.25)] sm:px-6 md:static md:flex md:flex-row md:justify-center md:gap-8 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
            >
              {items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end
                    className={`relative flex min-h-12 items-center text-base font-semibold no-underline hover:text-ink md:inline-flex md:text-sm ${item.active ? 'font-extrabold text-ink' : 'text-muted'}`}
                  >
                    {item.label}
                    {item.active && (
                      <span aria-hidden="true" className="accent-bar absolute bottom-2 left-0 h-1 w-8 rounded-full md:inset-x-0 md:bottom-0 md:w-auto" />
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex shrink-0 justify-end md:grow md:basis-0">
            {/* A link to the same page in the other language (a page load: each language has its own URL).
                Mobile shows only the code ("EN"); the accessible name stays "English" / "Français", which contains it (2.5.3). */}
            <a
              href={pathInLang(other, pathname)}
              hrefLang={other}
              lang={other}
              onClick={() => {
                try {
                  localStorage.setItem(LANG_KEY, other)
                  sessionStorage.setItem(FOCUS_AFTER_SWITCH, '1')
                } catch {
                  /* storage unavailable: the new page loads without moving focus, and the choice is not saved */
                }
              }}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-line-strong bg-transparent px-3 text-sm font-bold text-ink no-underline hover:border-ink group-data-[compact]/header:px-1.5 md:px-4"
            >
              <span aria-hidden="true" className="text-xs font-extrabold uppercase md:text-muted">
                {other}
              </span>
              <span className="max-md:sr-only">{t('lang.switch')}</span>
            </a>
          </div>
        </div>
      </header>

      <main id="contenu" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted sm:px-6 lg:px-8">
          <p>{t('footer.text')}</p>
          <Link to="/about" className="inline-flex min-h-11 items-center font-bold text-ink underline">
            {t('footer.method')}
          </Link>
        </div>
      </footer>
    </div>
  )
}
