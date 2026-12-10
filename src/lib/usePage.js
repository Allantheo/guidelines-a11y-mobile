import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { useI18n } from '../i18n/I18nProvider.jsx'

/**
 * Sets document.title ("<Page title> — <site name>") and moves focus to the <h1>
 * (tabIndex=-1) after a client-side navigation or a language switch, so screen readers
 * announce the new page. No focus move on first load (location.key === 'default').
 */
export function usePage(title) {
  const headingRef = useRef(null)
  const location = useLocation()
  const { t, lang } = useI18n()
  const firstLang = useRef(lang)

  useEffect(() => {
    const site = t('site.name')
    document.title = title ? `${title} — ${site}` : site
  }, [title, t])

  useEffect(() => {
    if (location.key !== 'default' && !location.hash) {
      headingRef.current?.focus()
    }
  }, [location.key, location.hash])

  useEffect(() => {
    if (lang !== firstLang.current) {
      firstLang.current = lang
      headingRef.current?.focus()
    }
  }, [lang])

  return headingRef
}
