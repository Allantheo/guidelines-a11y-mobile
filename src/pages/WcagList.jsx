import { Link } from 'react-router'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { usePage } from '../lib/usePage.js'
import { componentsUsing, criteria, criterionPath, principles } from '../lib/wcag.js'
import { Badge } from '../components/data-ui.jsx'

/** /wcag: the criteria used by the documented components, grouped by WCAG 2.2 principle. */
export default function WcagList() {
  const { t, tn, loc } = useI18n()
  const h1Ref = usePage(t('wcagPage.listTitle'))
  const groups = principles
    .map((p) => ({ ...p, items: criteria.filter((c) => c.principle === p.n) }))
    .filter((g) => g.items.length > 0)

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[24rem] bg-[radial-gradient(50rem_20rem_at_70%_0%,var(--color-glow),transparent_70%)]"
      />
      <article className="relative mx-auto max-w-5xl px-4 pb-20 pt-12 sm:px-6 lg:px-8">
        <p className="eyebrow">{t('wcagPage.eyebrow')}</p>
        <h1 ref={h1Ref} tabIndex={-1} className="mt-3 text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-none tracking-[-0.04em]">
          {t('wcagPage.listTitle')}
        </h1>
        <p className="mt-6 max-w-3xl text-lg text-muted">{tn('wcagPage.listIntro', criteria.length)}</p>

        {groups.map((g) => (
          <section key={g.n} aria-labelledby={`principle-${g.n}`} className="mt-14">
            <h2 id={`principle-${g.n}`} tabIndex={-1} className="text-3xl font-extrabold tracking-tight">
              {g.n}. {loc(g.title)}
            </h2>
            <p className="mt-2 max-w-3xl text-muted">{loc(g.description)}</p>
            <ul className="mt-5 grid gap-3">
              {g.items.map((c) => {
                const used = componentsUsing(c.sc)
                return (
                  <li key={c.sc}>
                    <Link
                      to={criterionPath(c.sc)}
                      className="card flex min-h-11 min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 no-underline hover:border-ink"
                    >
                      {/* One inline box, so the space between number and title stays in the accessible name. */}
                      <span className="min-w-0 grow basis-[10rem] [overflow-wrap:anywhere]">
                        <span className="font-extrabold text-muted">{c.sc}</span>{' '}
                        <span className="font-bold underline decoration-line-strong underline-offset-4">{loc(c.title)}</span>
                      </span>
                      <Badge kind="level">{t('wcag.level', { level: c.level })}</Badge>
                      <span className="w-full text-sm text-muted">
                        {tn('wcagPage.usedBy', used.length, { names: used.map((d) => loc(d.name)).join(', ') })}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </article>
    </div>
  )
}
