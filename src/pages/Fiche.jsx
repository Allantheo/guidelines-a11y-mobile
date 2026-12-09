import { useParams } from 'react-router'
import { getFiche } from '../lib/fiches.js'
import { usePage } from '../lib/usePage.js'
import { Section, RichText } from '../components/sections.jsx'
import PlatformBadge from '../components/PlatformBadge.jsx'
import NotFound from './NotFound.jsx'

export default function Fiche() {
  const { slug } = useParams()
  const fiche = getFiche(slug)
  if (!fiche) return <NotFound />
  return <FicheContent key={fiche.slug} fiche={fiche} />
}

function FicheContent({ fiche }) {
  const h1Ref = usePage(fiche.title)
  const sections = fiche.sections.map((s, i) => ({ ...s, id: s.id ?? `section-${i + 1}` }))
  const updated = fiche.updated
    ? new Date(fiche.updated).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    : null

  return (
    <article className="max-w-4xl">
      <header className="border-b border-slate-300 pb-6">
        <h1 ref={h1Ref} tabIndex={-1} className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {fiche.title}
        </h1>
        {fiche.summary && (
          <p className="mt-3 max-w-prose text-lg text-slate-700">
            <RichText text={fiche.summary} />
          </p>
        )}
        <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-700">
          <div className="flex flex-wrap items-center gap-2">
            <dt>Plateformes :</dt>
            {fiche.platforms.map((p) => (
              <dd key={p}>
                <PlatformBadge id={p} />
              </dd>
            ))}
          </div>
          {updated && (
            <div className="flex gap-2">
              <dt>Mise à jour :</dt>
              <dd>
                <time dateTime={fiche.updated}>{updated}</time>
              </dd>
            </div>
          )}
        </dl>
      </header>

      <nav aria-label="Sur cette page" className="mt-6 rounded-lg bg-slate-50 p-4">
        <p className="text-sm font-bold text-slate-900">Sur cette page</p>
        <ol className="mt-2 list-decimal space-y-1 pl-6 text-slate-800">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="text-blue-700 underline hover:text-blue-900">
                {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-10">
        {sections.map((s, i) => (
          <Section key={s.id} section={s} ficheSlug={fiche.slug} index={i} />
        ))}
      </div>
    </article>
  )
}
