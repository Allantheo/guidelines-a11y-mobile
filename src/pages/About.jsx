import { useId } from 'react'
import { Link } from 'react-router'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { usePage } from '../lib/usePage.js'
import { collectNotApplicable, collectRefs, components } from '../lib/components.js'
import { AuthorityBadge, Badge, ConflictsContext, ItemScope, Refs, SourceName } from '../components/data-ui.jsx'

const AUTHORITIES = ['W3C', 'Platform', 'Practitioner', 'Observed', 'Interpreted']
const FIELD_KEY = { navigationFocus: 'field', screenReader: 'field' }

export default function About() {
  const { t } = useI18n()
  const h1Ref = usePage(t('about.title'), t('about.intro'))

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[24rem] bg-transparent"
      />
      <article className="relative mx-auto max-w-5xl px-4 pb-20 pt-12 sm:px-6 lg:px-8">
        <p className="eyebrow">{t('about.eyebrow')}</p>
        <h1 ref={h1Ref} tabIndex={-1} className="mt-3 text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-none tracking-[-0.04em]">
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
              <div key={kind} className="grid gap-2 p-4 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
                <dt className="min-w-0">
                  <Badge kind={kind}>{t(label)}</Badge>
                </dt>
                <dd className="min-w-0 text-sm">{t(text)}</dd>
              </div>
            ))}
            <div className="grid gap-2 p-4 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
              <dt className="flex min-w-0 flex-wrap gap-1.5">
                <Badge kind="wcag-requirement">{t('badge.kind.wcag-requirement')}</Badge>
                <Badge kind="platform-recommendation">{t('badge.kind.platform-recommendation')}</Badge>
                <Badge kind="practitioner-threshold">{t('badge.kind.practitioner-threshold')}</Badge>
                <Badge kind="below">{t('badge.compared.below')}</Badge>
                <Badge kind="meets">{t('badge.compared.meets')}</Badge>
                <Badge kind="exceeds">{t('badge.compared.exceeds')}</Badge>
              </dt>
              <dd className="min-w-0 text-sm">{t('about.badges.kinds')}</dd>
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
                  <ItemScope value={`${loc(conflict.fieldLabel)}, ${t('conflict.claim', { n: i + 1 })}`}>
                    <Refs refs={cl.refs} />
                  </ItemScope>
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

/*
 * Data table that never needs a horizontal swipe: below 640 px each row becomes a stacked block, with
 * the column name shown above each cell (aria-hidden: the restated header roles already give it).
 * Changing the display of table elements drops their semantics in WebKit, so the native roles are
 * restated: a justified exception to the "no redundant roles" rule (CLAUDE.md §10).
 * rows: [{ key, cells: [{ content, header?: true, className? }] }]
 */
function Table({ caption, head, rows }) {
  const id = useId()
  return (
    <div className="card relative">
      <table role="table" aria-labelledby={id} className="block w-full border-collapse text-left text-sm sm:table">
        <caption id={id} className="block px-4 pt-4 text-left font-bold sm:table-caption sm:px-5">
          {caption}
        </caption>
        <thead role="rowgroup" className="sr-only left-0 top-0 block sm:not-sr-only sm:table-header-group">
          <tr role="row" className="border-b border-line-strong">
            {head.map((h) => (
              <th key={h} role="columnheader" scope="col" className="eyebrow p-4">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block sm:table-row-group">
          {rows.map((r) => (
            <tr key={r.key} role="row" className="block border-b border-line px-4 py-3 align-top last:border-b-0 sm:table-row sm:p-0">
              {r.cells.map((c, i) => {
                const Cell = c.header ? 'th' : 'td'
                return (
                  <Cell
                    key={i}
                    role={c.header ? 'rowheader' : 'cell'}
                    scope={c.header ? 'row' : undefined}
                    className={`block py-1 [overflow-wrap:anywhere] sm:table-cell sm:p-4 ${c.className ?? ''}`}
                  >
                    <span aria-hidden="true" className="eyebrow mb-0.5 block font-bold sm:hidden">
                      {head[i]}
                    </span>
                    {c.content}
                  </Cell>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Gaps() {
  const { t, loc } = useI18n()
  return (
    <Table
      caption={t('about.gaps.caption')}
      head={[t('about.col.component'), t('about.col.point'), t('about.col.missing')]}
      rows={components.flatMap((c) =>
        c.gaps.map((g, i) => ({
          key: `${c.id}-${i}`,
          cells: [
            { content: loc(c.name), className: 'font-semibold' },
            { content: loc(g.fieldLabel), header: true, className: 'font-semibold' },
            { content: loc(g.missing) },
          ],
        })),
      )}
    />
  )
}

function NotApplicableTable() {
  const { t, loc } = useI18n()
  const label = (n) => {
    const where = n.section === 'screenReader' ? t(`sr.${n.platform}`) : t(`platform.${n.platform}`)
    return t('about.naPoint', { field: t(`${FIELD_KEY[n.section]}.${n.field}`), platform: where })
  }
  return (
    <Table
      caption={t('about.na.caption')}
      head={[t('about.col.component'), t('about.col.point'), t('about.col.justification')]}
      rows={components.flatMap((c) =>
        collectNotApplicable(c).map((n, i) => ({
          key: `${c.id}-${i}`,
          cells: [
            { content: loc(c.name), className: 'font-semibold' },
            { content: label(n), header: true, className: 'font-semibold' },
            { content: loc(n.value.justification) },
          ],
        })),
      )}
    />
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
    <Table
      caption={t('about.sources.caption')}
      head={[t('about.col.file'), t('about.col.authority'), t('about.col.count')]}
      rows={rows.map((r) => ({
        key: r.file,
        cells: [
          { content: <SourceName file={r.file} className="text-sm" />, header: true, className: 'font-normal' },
          { content: <AuthorityBadge authority={r.authority} /> },
          { content: r.count },
        ],
      }))}
    />
  )
}
