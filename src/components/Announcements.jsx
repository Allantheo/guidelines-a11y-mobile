import { useI18n } from '../i18n/I18nProvider.jsx'
import { Badge, ContextLabel, ItemScope, REGIONS, Refs, isRegional, pickRegion } from './data-ui.jsx'

/*
 * Screen reader announcements (CLAUDE.md §2 scoped exception, §3 item 15).
 * Observed always wins; otherwise the Interpreted prediction is shown, labelled as
 * "probable, not tested", with its confidence (text + glyph) and a "Why?" disclosure.
 * Interpreted content is never shown as Observed, nor as an owner decision.
 */

const CONF_GLYPH = { high: '●●●', medium: '●●○', low: '●○○' }

export function confidenceOf(interpreted, lang) {
  const c = interpreted?.confidence
  return typeof c === 'string' ? c : c?.[lang]
}

/** True when the active language's text or hint is split into regional variants (fr-CA / fr-FR). */
const isSplit = (it, loc) => !!it && (isRegional(loc(it.text)) || isRegional(loc(it.hint)))

/** The first focus case of a screen reader block (used by the "What the user hears" bubble). */
export const primaryCase = (block) => block?.announcements?.find((a) => a.event === 'focus') ?? null

export function ConfidenceBadge({ level }) {
  const { t } = useI18n()
  if (!level) return null
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-line-strong bg-white px-2 py-0.5 text-xs font-bold text-ink [overflow-wrap:anywhere]">
      <span aria-hidden="true" className="tracking-tight">
        {CONF_GLYPH[level]}
      </span>
      {t('conf.label', { level: t(`conf.${level}`) })}
    </span>
  )
}

/** Label row shown above an announcement: tested, probable (interpreted) or not found. */
export function AnnouncementStatus({ c }) {
  const { t, lang } = useI18n()
  if (c.observed) {
    return (
      <span className="flex flex-wrap items-center gap-2">
        <Badge kind="Observed">{t('hears.tested')}</Badge>
        {c.mismatch && <Badge kind="conflict">{t('ann.mismatch')}</Badge>}
      </span>
    )
  }
  if (c.interpreted) {
    const level = confidenceOf(c.interpreted, lang)
    return (
      <span className="flex flex-wrap items-center gap-2">
        <Badge kind="Interpreted">{t('ann.probable')}</Badge>
        {/* A split prediction shows one confidence per regional variant, next to each text. */}
        {typeof level === 'string' && <ConfidenceBadge level={level} />}
      </span>
    )
  }
  return <Badge kind="notCovered">{t('ann.notFound')}</Badge>
}

/** The spoken text (or the "not found" note), then the "Why?" disclosure for a prediction. */
export function AnnouncementBody({ c, large = false }) {
  const { t, loc, lang } = useI18n()
  const it = c.interpreted
  const quoteCls = large
    ? 'rounded-2xl rounded-tl-sm border border-line bg-white p-4 text-lg font-semibold'
    : 'rounded-xl border border-line bg-white px-3 py-2 font-semibold'
  const label = (r) => <span className="block text-sm font-bold text-ink">{t(`region.${r}`)}</span>
  if (c.observed) {
    const text = loc(c.observed.text)
    return (
      <>
        {isRegional(text) ? (
          <div className="space-y-2">
            {REGIONS.map((r) => (
              <div key={r}>
                {label(r)}
                <blockquote lang={r} className={quoteCls}>
                  {text[r]}
                </blockquote>
              </div>
            ))}
          </div>
        ) : (
          <blockquote className={quoteCls}>{text}</blockquote>
        )}
        <Refs refs={c.observed.refs} />
      </>
    )
  }
  if (!it) return <p className="text-muted">{loc(c.notFound)}</p>
  const spoken = (text, hint, langAttr) => (
    <blockquote lang={langAttr} className={`${quoteCls} border-dashed`}>
      <p>{text}</p>
      {hint && (
        <p className="mt-1 text-base font-normal">
          <span className="text-muted">{t('ann.afterPause')} </span>
          {hint}
        </p>
      )}
    </blockquote>
  )
  const conf = confidenceOf(it, lang)
  return (
    <>
      {isSplit(it, loc) ? (
        <div className="space-y-3">
          {REGIONS.map((r) => (
            <div key={r}>
              <div className="mb-1 flex flex-wrap items-center gap-2">
                {label(r)}
                <ConfidenceBadge level={pickRegion(conf, r)} />
              </div>
              {spoken(pickRegion(loc(it.text), r), pickRegion(loc(it.hint), r), r)}
            </div>
          ))}
        </div>
      ) : (
        spoken(loc(it.text), loc(it.hint))
      )}
      {it.regionalNote && <p className="mt-2 text-sm">{loc(it.regionalNote)}</p>}
      <details className="group mt-2">
        <summary className="inline-flex min-h-6 cursor-pointer items-center gap-1 text-sm font-semibold underline decoration-line-strong underline-offset-4">
          <ContextLabel label={t('ann.why')} />
        </summary>
        <div className="mt-2 space-y-2 rounded-2xl bg-cream p-3 text-sm">
          <p>{loc(it.reasoning)}</p>
          <p>
            <span className="font-bold">{t('ann.assumptions')} </span>
            {loc(it.assumptions)}
          </p>
          <Refs refs={it.refs} />
        </div>
      </details>
    </>
  )
}

/** Every announcement case of one screen reader, for the screen reader section. */
export function AnnouncementList({ block, headingId }) {
  const { t, loc } = useI18n()
  const cases = block?.announcements ?? []
  if (!cases.length) return null
  return (
    <section aria-labelledby={headingId} className="card mt-4 p-6">
      <h3 id={headingId} className="text-lg font-extrabold">
        {t('ann.title')}
      </h3>
      <p className="mt-1 text-sm text-muted">{t('ann.intro')}</p>
      <ul className="mt-4 space-y-5">
        {cases.map((c, i) => (
          <li key={c.id} className="border-t border-line pt-4 first:border-t-0 first:pt-0">
            <p className="font-bold">
              {loc(c.case)}
            </p>
            <div className="mt-2">
              <AnnouncementStatus c={c} />
            </div>
            <div className="mt-2">
              <ItemScope value={`${t('ann.title')}, ${i + 1}`}>
                <AnnouncementBody c={c} />
              </ItemScope>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
