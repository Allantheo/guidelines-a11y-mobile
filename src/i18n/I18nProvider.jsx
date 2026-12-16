import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import en from './en.json'
import fr from './fr.json'

const DICTS = { en, fr }
const I18nContext = createContext(null)

export const LANGS = ['en', 'fr']
/** localStorage key of the language chosen with the switch. Its only use: the English home redirects to /fr/ when it is "fr" (scripts/prerender.mjs). */
export const LANG_KEY = 'lang'
const BASE = import.meta.env.BASE_URL // "/" or "/<repo>/", always with a trailing slash

/**
 * The language is part of the URL: English at the site root, French under /fr/.
 * Returns the language and the router basename for a full pathname (BASE included).
 */
export function langFromPath(pathname) {
  const rest = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : ''
  const lang = rest === 'fr' || rest.startsWith('fr/') ? 'fr' : 'en'
  const root = BASE.replace(/\/$/, '')
  return { lang, basename: lang === 'fr' ? `${root}/fr` : root || '/' }
}

/** Full URL path of a router pathname ("/wcag/1.4.3") in a language, with a trailing slash. */
export function pathInLang(lang, pathname) {
  const rest = pathname.replace(/^\/+/, '').replace(/\/*$/, '')
  return `${BASE}${lang === 'fr' ? 'fr/' : ''}${rest ? `${rest}/` : ''}`
}

export function I18nProvider({ lang, children }) {
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const t = useCallback(
    (key, vars) => {
      let s = DICTS[lang][key]
      if (s === undefined) {
        if (import.meta.env.DEV) console.warn(`Missing translation key: ${key}`)
        s = key
      }
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v)
      return s
    },
    [lang],
  )

  /** Plural helper: uses "<key>.one" / "<key>.other". */
  const tn = useCallback((key, n, vars) => t(`${key}.${n === 1 ? "one" : "other"}`, { ...vars, n }), [t])

  /** Picks the active language from a localized { en, fr } field. */
  const loc = useCallback((field) => (field && typeof field === 'object' ? field[lang] : field), [lang])

  const value = useMemo(() => ({ lang, t, tn, loc }), [lang, t, tn, loc])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>')
  return ctx
}
