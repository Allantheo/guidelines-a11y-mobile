/**
 * WCAG criterion pages: data/wcag/<number>.json (one per criterion used by a component) and
 * data/wcag-principles.json. Adding a criterion file adds its page; the list of components that use a
 * criterion is computed from data/components/*.json.
 */
import principlesData from '/data/wcag-principles.json'
import { components } from './components.js'

const modules = import.meta.glob('/data/wcag/*.json', { eager: true, import: 'default' })

const key = (sc) => sc.split('.').map(Number)
const compare = (a, b) => {
  const [x, y] = [key(a.sc), key(b.sc)]
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0)
  return 0
}

export const criteria = Object.values(modules).filter((c) => c && c.sc).sort(compare)

export const principles = principlesData

export const getCriterion = (sc) => criteria.find((c) => c.sc === sc)

export const criterionPath = (sc) => `/wcag/${sc}`

/** Components whose wcag[] lists this criterion, in catalog order of the published files. */
export const componentsUsing = (sc) => components.filter((c) => c.wcag?.some((w) => w.sc === sc))
