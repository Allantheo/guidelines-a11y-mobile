/**
 * Chargement automatique des fiches : tout fichier JSON déposé dans
 * src/content/fiches/ est ajouté au site, sans autre modification.
 */
const modules = import.meta.glob('../content/fiches/*.json', { eager: true, import: 'default' })

export const PLATFORMS = [
  { id: 'ios', label: 'iOS' },
  { id: 'android', label: 'Android' },
  { id: 'wcag', label: 'WCAG 2.2' },
]

export const platformLabel = (id) => PLATFORMS.find((p) => p.id === id)?.label ?? id

export const fiches = Object.values(modules)
  .filter((f) => f && f.slug && f.title)
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.title.localeCompare(b.title, 'fr'))

export const getFiche = (slug) => fiches.find((f) => f.slug === slug)

export const filterFiches = (platform) =>
  platform === 'all' ? fiches : fiches.filter((f) => f.platforms?.includes(platform))
