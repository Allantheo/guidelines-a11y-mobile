import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import en from './en.json'
import fr from './fr.json'

const DICTS = { en, fr }
const STORAGE_KEY = 'lang'
const I18nContext = createContext(null)

function initialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'fr') return saved
  } catch {
    /* storage unavailable: fall back to the browser language */
  }
  return navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en'
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      /* ignore */
    }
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

  const value = useMemo(() => ({ lang, setLang: setLangState, t, tn, loc }), [lang, t, tn, loc])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>')
  return ctx
}
