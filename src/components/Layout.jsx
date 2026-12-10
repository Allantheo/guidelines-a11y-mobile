import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useHashTarget } from '../lib/useHashTarget.js'

export default function Layout() {
  const { t, lang, setLang } = useI18n()
  const { pathname } = useLocation()
  const other = lang === 'en' ? 'fr' : 'en'
  useHashTarget()

  // "Glossary" stays hidden until sourced glossary content exists.
  const items = [
    { to: '/', label: t('nav.components'), active: pathname === '/' || pathname.startsWith('/components/') },
    { to: '/about', label: t('nav.about'), active: pathname.startsWith('/about') },
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:font-bold focus:shadow-lg"
      >
        {t('nav.skip')}
      </a>

      {/* Preliminary release notice: a labelled region (no heading before the <h1>, CLAUDE.md §10), not a modal, not dismissible. */}
      <section aria-labelledby="prelim-label" className="border-b border-accent-edge bg-glow">
        <p className="mx-auto max-w-7xl px-4 py-2 text-sm text-ink sm:px-6 lg:px-8">
          <strong id="prelim-label" className="font-extrabold">
            {t('prelim.label')}
          </strong>
          <span aria-hidden="true"> · </span>
          <span>{t('prelim.text')}</span>
        </p>
      </section>

      <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-4 px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr] lg:px-8">
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold no-underline">
            <span aria-hidden="true" className="inline-flex size-7 items-center justify-center rounded-full border border-accent-edge bg-accent text-xs">
              ✦
            </span>
            <span className="max-sm:sr-only">{t('site.name')}</span>
          </Link>
          <nav aria-label={t('nav.main')} className="order-last col-span-2 md:order-none md:col-span-1">
            <ul className="flex justify-center gap-6 sm:gap-8">
              {items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end
                    className={`relative inline-flex min-h-12 items-center text-sm font-semibold no-underline hover:text-ink ${item.active ? 'font-extrabold text-ink' : 'text-muted'}`}
                  >
                    {item.label}
                    {item.active && <span aria-hidden="true" className="accent-bar absolute inset-x-0 bottom-0 h-1 rounded-full" />}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex justify-end">
            {/* The two-letter code is decorative and sits outside the button, so the button's only name is "English" / "Français". */}
            <span className="relative inline-flex">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs font-extrabold uppercase text-muted"
              >
                {other}
              </span>
              <button
                type="button"
                lang={other}
                onClick={() => setLang(other)}
                className="inline-flex min-h-11 items-center rounded-full border border-line-strong bg-transparent pl-10 pr-4 text-sm font-bold hover:border-ink"
              >
                {t('lang.switch')}
              </button>
            </span>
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
