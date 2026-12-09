import { Link } from 'react-router'
import { fiches } from '../lib/fiches.js'
import { usePage } from '../lib/usePage.js'
import PlatformBadge from '../components/PlatformBadge.jsx'

const REFERENTIELS = [
  {
    id: 'ios',
    title: 'iOS',
    text: 'Apple Human Interface Guidelines : unités en points (pt), VoiceOver, Dynamic Type, Switch Control.',
  },
  {
    id: 'android',
    title: 'Android',
    text: 'Material Design et Android Accessibility : unités en dp / sp, TalkBack, Accessibility Scanner.',
  },
  {
    id: 'wcag',
    title: 'WCAG 2.2',
    text: 'Le référentiel W3C, niveau AA : base légale (RGAA, EN 301 549) pour le web et les applications.',
  },
]

export default function Home() {
  const h1Ref = usePage(null)

  return (
    <div className="max-w-4xl">
      <h1 ref={h1Ref} tabIndex={-1} className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Guidelines d'accessibilité mobile
      </h1>
      <p className="mt-4 max-w-prose text-lg leading-relaxed text-slate-700">
        Des fiches pratiques pour concevoir et développer des applications iOS et Android accessibles. Chaque fiche
        compare les recommandations des plateformes avec les critères WCAG 2.2, et se termine par une checklist de
        handoff entre design et développement.
      </p>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-slate-900">Trois référentiels</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {REFERENTIELS.map((r) => (
            <li key={r.id} className="rounded-lg border border-slate-300 bg-white p-5">
              <h3 className="text-lg font-bold text-slate-900">
                <PlatformBadge id={r.id} />
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{r.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-slate-900">Fiches disponibles</h2>
        <ul className="mt-4 space-y-4">
          {fiches.map((f) => (
            <li key={f.slug} className="rounded-lg border border-slate-300 p-5 hover:border-slate-500">
              <h3 className="text-xl font-bold">
                <Link to={`/fiches/${f.slug}`} className="text-blue-700 underline hover:text-blue-900">
                  {f.title}
                </Link>
              </h3>
              <p className="mt-2 text-slate-700">{f.summary}</p>
              <p className="mt-3 flex flex-wrap gap-2">
                {f.platforms.map((p) => (
                  <PlatformBadge key={p} id={p} />
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-slate-900">Comment utiliser ces fiches</h2>
        <ol className="mt-4 max-w-prose list-decimal space-y-2 pl-6 text-slate-800">
          <li>Filtrez les fiches par plateforme dans la navigation latérale.</li>
          <li>Lisez le tableau comparatif pour connaître les valeurs de référence de chaque plateforme.</li>
          <li>Appliquez les règles « À faire / À éviter » pendant la conception.</li>
          <li>Validez la checklist de handoff avant de transmettre les maquettes aux développeurs.</li>
        </ol>
      </section>
    </div>
  )
}
