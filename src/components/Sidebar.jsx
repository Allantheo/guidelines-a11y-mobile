import { NavLink } from 'react-router'
import { PLATFORMS, filterFiches } from '../lib/fiches.js'
import PlatformBadge from './PlatformBadge.jsx'

const OPTIONS = [{ id: 'all', label: 'Toutes' }, ...PLATFORMS]

export default function Sidebar({ platform, onPlatformChange }) {
  const visible = filterFiches(platform)
  const count = visible.length

  return (
    <aside className="border-b border-slate-300 bg-slate-50 px-4 py-6 sm:px-6 lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
      <form onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700">
            Filtrer par plateforme
          </legend>
          <div className="flex flex-wrap gap-2">
            {OPTIONS.map((opt) => (
              <label
                key={opt.id}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-slate-500 bg-white px-3 text-sm font-medium text-slate-800 has-checked:border-blue-700 has-checked:bg-blue-50 has-checked:font-bold has-checked:text-blue-900"
              >
                <input
                  type="radio"
                  name="plateforme"
                  value={opt.id}
                  checked={platform === opt.id}
                  onChange={() => onPlatformChange(opt.id)}
                  className="size-4"
                />
                {opt.label}
              </label>
            ))}
          </div>
        </fieldset>
        <output className="mt-3 block text-sm text-slate-700" aria-live="polite">
          {count} fiche{count > 1 ? 's' : ''} {platform === 'all' ? 'au total' : 'pour ce filtre'}
        </output>
      </form>

      <nav aria-label="Fiches" className="mt-6">
        <ul className="space-y-1">
          <li>
            <NavLink to="/" end className={linkClass}>
              Accueil
            </NavLink>
          </li>
          {visible.map((f) => (
            <li key={f.slug}>
              <NavLink to={`/fiches/${f.slug}`} className={linkClass}>
                <span className="block">{f.title}</span>
                <span className="mt-1 flex flex-wrap gap-1">
                  {f.platforms.map((p) => (
                    <PlatformBadge key={p} id={p} size="sm" />
                  ))}
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
        {count === 0 && (
          <p className="mt-2 text-sm text-slate-700">Aucune fiche pour cette plateforme pour le moment.</p>
        )}
      </nav>
    </aside>
  )
}

function linkClass({ isActive }) {
  const base =
    'block min-h-11 rounded-md border-l-4 px-3 py-2 text-slate-800 no-underline hover:bg-white hover:underline'
  return isActive
    ? `${base} border-blue-700 bg-white font-bold text-blue-900`
    : `${base} border-transparent`
}
