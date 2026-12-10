import { useId } from 'react'
import { Link } from 'react-router'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { usePage } from '../lib/usePage.js'
import { collectNotApplicable, collectRefs, components } from '../lib/components.js'
import { AuthorityBadge, Badge, ConflictsContext, Refs } from '../components/data-ui.jsx'

const AUTHORITIES = ['W3C', 'Platform', 'Practitioner', 'Observed', 'Interpreted']
const FIELD_KEY = { navigationFocus: 'field', screenReader: 'field' }

export default function About() {
  const { t } = useI18n()
  const h1Ref = usePage(t('about.title'))

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[24rem] bg-[radial-gradient(50rem_20rem_at_70%_0%,var(--color-glow),transparent_70%)]"
      />
      <article className="relative mx-auto max-w-5xl px-4 pb-20 pt-12 sm:px-6 lg:px-8">
        <p className="eyebrow">{t('about.eyebrow')}</p>
        <h1 ref={h1Ref} tabIndex={-1} className="mt-3 text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-none tracking-[-0.04em]">
          {t('about.title')}
        </h1>
        <p className="mt-6 max-w-3xl text-lg text-muted">{t('about.intro')}</p>

        <Section id="authority" title={t('about.authority.title')}>
          <p className="max-w-3xl text-muted">{t('about.authority.intro')}</p>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            {AUTHORITIES.map((a) => (
              <div key={a} className="card p-5">
                <dt>
                  <AuthorityBadge authority={a} />
                </dt>
                <dd className="mt-3 text-sm">{t(`about.authority.${a}`)}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="badges" title={t('about.badges.title')}>
          <p className="max-w-3xl text-muted">{t('about.badges.intro')}</p>
          <dl className="card mt-5 divide-y divide-line p-2">
            {[
              ['conflict', 'badge.conflictExplain', 'about.badges.conflict'],
              ['needsReview', 'badge.needsReview', 'about.badges.needsReview'],
              ['practitionerOnly', 'badge.practitionerOnly', 'about.badges.practitionerOnly'],
              ['notCovered', 'badge.notCovered', 'about.badges.notCovered'],
              ['notApplicable', 'badge.notApplicable', 'about.badges.notApplicable'],
            ].map(([kind, label, text]) => (
              <div key={kind} className="grid gap-2 p-4 sm:grid-cols-[16rem_1fr]">
                <dt>
                  <Badge kind={kind}>{t(label)}</Badge>
                </dt>
                <dd className="text-sm">{t(text)}</dd>
              </div>
            ))}
            <div className="grid gap-2 p-4 sm:grid-cols-[16rem_1fr]">
              <dt className="flex flex-wrap gap-1.5">
                <Badge kind="wcag-requirement">{t('badge.kind.wcag-requirement')}</Badge>
                <Badge kind="platform-recommendation">{t('badge.kind.platform-recommendation')}</Badge>
                <Badge kind="practitioner-threshold">{t('badge.kind.practitioner-threshold')}</Badge>
                <Badge kind="below">{t('badge.compared.below')}</Badge>
                <Badge kind="meets">{t('badge.compared.meets')}</Badge>
                <Badge kind="exceeds">{t('badge.compared.exceeds')}</Badge>
              </dt>
              <dd className="text-sm">{t('about.badges.kinds')}</dd>
            </div>
          </dl>
        </Section>

        <Section id="conflicts" title={t('about.conflicts.title')}>
          <Conflicts />
        </Section>

        <Section id="gaps" title={t('about.gaps.title')}>
          <Gaps />
        </Section>

        <Section id="not-applicable" title={t('about.na.title')}>
          <NotApplicableTable />
        </Section>

        <Section id="sources" title={t('about.sources.title')}>
          <SourcesTable />
        </Section>
      </article>
    </div>
  )
}

function Section({ id, title, children }) {
  return (
    <section aria-labelledby={id} className="mt-16">
      <h2 id={id} tabIndex={-1} className="text-3xl font-extrabold tracking-tight">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  )
}

function Conflicts() {
  const { t, loc } = useI18n()
  const all = components.flatMap((c) => c.conflicts.map((x) => ({ component: c, conflict: x })))
  if (!all.length) return <p>{t('about.conflicts.none')}</p>
  return (
    <div className="grid gap-4">
      {all.map(({ component, conflict }) => (
        <ConflictsContext.Provider key={`${component.id}-${conflict.id}`} value={component.conflicts}>
          <div className="card p-6">
            <p className="eyebrow">
              <Link to={`/components/${component.id}`} className="text-ink underline">
                {loc(component.name)}
              </Link>
            </p>
            <h3 className="mt-2 flex flex-wrap items-center gap-2 text-lg font-extrabold">
              <Badge kind="conflict">{t('badge.conflict')}</Badge>
              {loc(conflict.fieldLabel)}
            </h3>
            <ol className="mt-4 space-y-4">
              {conflict.claims.map((cl, i) => (
                <li key={i} className="rounded-2xl bg-cream p-4">
                  <p className="flex flex-wrap items-center gap-2 font-bold">
                    {t('conflict.claim', { n: i + 1 })}
                    {cl.kind && <Badge kind={cl.kind}>{t(`badge.kind.${cl.kind}`)}</Badge>}
                  </p>
                  <p className="mt-1">{loc(cl.text)}</p>
                  <Refs refs={cl.refs} />
                </li>
              ))}
            </ol>
            {conflict.note && (
              <p className="mt-4 text-muted">
                <span className="font-semibold text-ink">{t('label.note')}</span> {loc(conflict.note)}
              </p>
            )}
          </div>
        </ConflictsContext.Provider>
      ))}
    </div>
  )
}

function Table({ caption, head, children }) {
  const id = useId()
  return (
    <div role="region" aria-labelledby={id} tabIndex={0} className="card overflow-x-auto">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
        <caption id={id} className="px-5 pt-4 text-left font-bold">
          {caption}
        </caption>
        <thead>
          <tr className="border-b border-line-strong">
            {head.map((h) => (
              <th key={h} scope="col" className="eyebrow p-4">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

function Gaps() {
  const { t, loc } = useI18n()
  return (
    <Table caption={t('about.gaps.caption')} head={[t('about.col.component'), t('about.col.point'), t('about.col.missing')]}>
      {components.flatMap((c) =>
        c.gaps.map((g, i) => (
          <tr key={`${c.id}-${i}`} className="border-b border-line align-top last:border-b-0">
            <td className="p-4 font-semibold">{loc(c.name)}</td>
            <th scope="row" className="p-4 font-semibold">
              {loc(g.fieldLabel)}
            </th>
            <td className="p-4">{loc(g.missing)}</td>
          </tr>
        )),
      )}
    </Table>
  )
}

function NotApplicableTable() {
  const { t, loc } = useI18n()
  const label = (n) => {
    const where = n.section === 'screenReader' ? t(`sr.${n.platform}`) : t(`platform.${n.platform}`)
    return t('about.naPoint', { field: t(`${FIELD_KEY[n.section]}.${n.field}`), platform: where })
  }
  return (
    <Table caption={t('about.na.caption')} head={[t('about.col.component'), t('about.col.point'), t('about.col.justification')]}>
      {components.flatMap((c) =>
        collectNotApplicable(c).map((n, i) => (
          <tr key={`${c.id}-${i}`} className="border-b border-line align-top last:border-b-0">
            <td className="p-4 font-semibold">{loc(c.name)}</td>
            <th scope="row" className="p-4 font-semibold">
              {label(n)}
            </th>
            <td className="p-4">{loc(n.value.justification)}</td>
          </tr>
        )),
      )}
    </Table>
  )
}

function SourcesTable() {
  const { t } = useI18n()
  const byFile = new Map()
  for (const c of components) {
    for (const r of collectRefs(c)) {
      const e = byFile.get(r.file) ?? { file: r.file, authority: r.authority, count: 0 }
      e.count += 1
      byFile.set(r.file, e)
    }
  }
  const order = Object.fromEntries(AUTHORITIES.map((a, i) => [a, i]))
  const rows = [...byFile.values()].sort((a, b) => order[a.authority] - order[b.authority] || a.file.localeCompare(b.file))
  return (
    <Table caption={t('about.sources.caption')} head={[t('about.col.file'), t('about.col.authority'), t('about.col.count')]}>
      {rows.map((r) => (
        <tr key={r.file} className="border-b border-line last:border-b-0">
          <th scope="row" className="p-4 font-normal">
            <code className="break-all font-mono text-xs">{r.file}</code>
          </th>
          <td className="p-4">
            <AuthorityBadge authority={r.authority} />
          </td>
          <td className="p-4">{r.count}</td>
        </tr>
      ))}
    </Table>
  )
}
