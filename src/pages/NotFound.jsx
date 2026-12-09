import { Link } from 'react-router'
import { usePage } from '../lib/usePage.js'

export default function NotFound() {
  const h1Ref = usePage('Page introuvable')
  return (
    <div className="max-w-prose">
      <h1 ref={h1Ref} tabIndex={-1} className="text-3xl font-bold text-slate-900">
        Page introuvable
      </h1>
      <p className="mt-4 text-slate-800">Cette page ou cette fiche n'existe pas (ou plus).</p>
      <p className="mt-4">
        <Link to="/" className="text-blue-700 underline hover:text-blue-900">
          Retour à l'accueil
        </Link>
      </p>
    </div>
  )
}
