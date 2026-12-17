import { Link, useParams } from 'react-router'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { usePage } from '../lib/usePage.js'
import { anchors } from '../lib/components.js'
import { componentsUsing, getCriterion, principles } from '../lib/wcag.js'
import { Badge, ItemScope, Refs, SourceName, Value, sourceAnchor } from '../components/data-ui.jsx'
import { quoteLang, sourceInfo } from '../lib/components.js'
import { ComponentIcon, UiIcon } from '../components/Icons.jsx'
import { tileClass } from '../components/Catalog.jsx'
import NotFound from './NotFound.jsx'

/** /wcag/<number>: one WCAG criterion, from data/wcag/<number>.json. */
export default function WcagCriterion() {
  const { sc } = useParams()
  const c = getCriterion(sc)
  if (!c) return <NotFound />
  return <CriterionContent key={c.sc} c={c} />
}

function CriterionContent({ c }) {
  const { t, loc } = useI18n()
  const h1Ref = usePage(`${c.sc} ${loc(c.title)}`, loc(c.intent?.text))
  const principle = principles.find((p) => p.n === c.principle)
  const used = componentsUsing(c.sc)

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[24rem] bg-transparent"
      />
      <article className="relative mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
        <Link to="/wcag" className="inline-flex min-h-11 max-w-full items-center gap-2 text-sm font-bold underline [overflow-wrap:anywhere]">
          <UiIcon name="back" className="size-4 shrink-0" />
          {t('wcagPage.back')}
        </Link>

        <header className="mt-6">
          <p className="eyebrow flex flex-wrap items-center gap-2">
            {t('wcagPage.eyebrow')}
            {principle && (
              <>
                <span aria-hidden="true">·</span>
                <span>{t('wcagPage.principle', { n: principle.n, title: loc(principle.title) })}</span>
              </>
            )}
          </p>
          <h1 ref={h1Ref} tabIndex={-1} className="mt-4 text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-tight tracking-[-0.03em] [overflow-wrap:anywhere]">
            {/* One text node after the number, so the accessible name keeps the space ("1.1.1 Non-text Content"). */}
            <span className="text-muted">{c.sc}</span>
            {` ${loc(c.title)}`}
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-3">
            <Badge kind="level">{t('wcag.level', { level: c.level })}</Badge>
          </p>
          <ItemScope value={`${c.sc} ${loc(c.title)}`}>
            <Refs refs={c.refs} />
          </ItemScope>
        </header>

        <OfficialText c={c} />

        <Section id="intent" title={t('wcagPage.intent')}>
          <div className="card p-4 sm:p-6">
            <Translated block={c.intent} />
            <p className="max-w-3xl text-lg">
              <Value value={c.intent.text} />
            </p>
            <ItemScope value={t('wcagPage.intent')}>
              <Refs refs={c.intent.refs} />
            </ItemScope>
          </div>
        </Section>

        <Section id="benefits" title={t('wcagPage.benefits')}>
          <div className="card p-4 sm:p-6">
            <Translated block={c.benefits} />
            <ul className="grid list-disc gap-2 pl-5">
              {c.benefits.items.map((b, i) => (
                <li key={i} className="min-w-0 [overflow-wrap:anywhere]">{loc(b)}</li>
              ))}
            </ul>
            <ItemScope value={t('wcagPage.benefits')}>
              <Refs refs={c.benefits.refs} />
            </ItemScope>
          </div>
        </Section>

        <Section id="mobile" title={t('wcagPage.mobile')}>
          <div className="card p-4 sm:p-6">
            {c.mobile.basis && (
              <p className="mb-3 flex flex-wrap gap-2">
                <Badge kind="W3C">{t(`wcagPage.basis.${c.mobile.basis}`)}</Badge>
              </p>
            )}
            <Translated block={c.mobile} />
            <p className="max-w-3xl">
              <Value value={c.mobile.text} />
            </p>
            {c.gaps
              .filter((g) => g.field === 'mobile')
              .map((g, i) => (
                <p key={i} className="mt-2 text-sm text-muted">
                  {loc(g.missing)}
                </p>
              ))}
            <ItemScope value={t('wcagPage.mobile')}>
              <Refs refs={c.mobile.refs} />
            </ItemScope>
          </div>
        </Section>

        <Section id="components" title={t('wcagPage.components')}>
          {used.length ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {used.map((d) => (
                <li key={d.id} className="flex">
                  <Link
                    to={`/components/${d.id}#${anchors.wcag(c.sc)}`}
                    className="card flex min-h-11 w-full min-w-0 flex-wrap items-center gap-3 p-4 no-underline hover:border-ink"
                  >
                    <span aria-hidden="true" className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-accent ${tileClass(d.category.id)}`}>
                      <ComponentIcon name={d.icon} className="size-5" />
                    </span>
                    <span className="min-w-0 grow basis-[8rem] font-bold underline decoration-line-strong underline-offset-4 [overflow-wrap:anywhere]">
                      {loc(d.name)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">{t('wcagPage.noComponents')}</p>
          )}
          <p className="mt-3 text-sm text-muted">{t('wcagPage.componentsNote')}</p>
        </Section>

        <Section id="official" title={t('wcagPage.official')}>
          <ul className="grid gap-2">
            <li>
              <a href={c.understandingUrl} className="inline-flex min-h-11 max-w-full items-center font-bold underline [overflow-wrap:anywhere]">
                {t('wcagPage.understandingLink', { sc: c.sc })}
              </a>
            </li>
            <li>
              <a href={c.specUrl} className="inline-flex min-h-11 max-w-full items-center font-bold underline [overflow-wrap:anywhere]">
                {t('wcagPage.specLink', { sc: c.sc })}
              </a>
            </li>
          </ul>
        </Section>
      </article>
    </div>
  )
}

/**
 * The success criterion's own wording, quoted from WCAG 2.2 (English) or its authorized French translation,
 * with its source deep-linked to the criterion. A quote that starts or stops mid-sentence gets an ellipsis.
 */
function OfficialText({ c }) {
  const { t, lang } = useI18n()
  const r = c.officialText?.refs?.find((x) => quoteLang(x.file) === lang)
  if (!r) return null
  const qLang = sourceInfo(r.file)?.lang ?? lang
  const before = /^\p{Ll}/u.test(r.quote) ? '…' : ''
  const after = /[.!?]$/.test(r.quote) ? '' : ' …'
  return (
    <section aria-labelledby="official-text" className="card mt-8 p-4 sm:p-6">
      <h2 id="official-text" className="eyebrow">
        {t('wcagPage.officialText')}
      </h2>
      <figure className="mt-3">
        <blockquote lang={qLang} className="max-w-3xl border-l-4 border-accent-edge pl-4 text-lg font-semibold [overflow-wrap:anywhere]">
          {before}
          {r.quote}
          {after}
        </blockquote>
        <figcaption className="mt-3 flex flex-wrap items-center gap-x-2 text-sm text-muted">
          {t('wcagPage.officialSource')}
          <SourceName file={r.file} anchor={sourceAnchor(r)} />
        </figcaption>
      </figure>
    </section>
  )
}

/** In French, a block whose French text is Claude's translation (no official French source) says so. */
function Translated({ block }) {
  const { t, lang } = useI18n()
  if (!block?.translated?.includes(lang)) return null
  return (
    <p className="mb-3">
      <Badge kind="translated">{t('badge.translated')}</Badge>
    </p>
  )
}

function Section({ id, title, children }) {
  return (
    <section aria-labelledby={id} className="mt-14">
      <h2 id={id} tabIndex={-1} className="text-3xl font-extrabold tracking-tight">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  )
}
