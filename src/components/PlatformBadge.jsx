import { platformLabel } from '../lib/fiches.js'

// Contrastes vérifiés : texte 900 sur fond 100 > 10:1
const STYLES = {
  ios: 'bg-slate-200 text-slate-900',
  android: 'bg-green-100 text-green-900',
  wcag: 'bg-blue-100 text-blue-900',
}

export default function PlatformBadge({ id, size = 'md' }) {
  const sizing = size === 'sm' ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-1 text-sm'
  return (
    <span className={`inline-block rounded font-semibold ${sizing} ${STYLES[id] ?? 'bg-slate-200 text-slate-900'}`}>
      {platformLabel(id)}
    </span>
  )
}
