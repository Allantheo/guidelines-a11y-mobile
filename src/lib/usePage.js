import { createContext, useContext, useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { useI18n } from '../i18n/I18nProvider.jsx'

/** Set by the language switch just before its page load, so the new page focuses its heading. */
export const FOCUS_AFTER_SWITCH = 'focus-heading'

/** Collects the page's <title> and meta description while prerendering (src/entry-server.jsx). */
export const HeadContext = createContext(null)

/** Plain-text meta description: markdown removed, cut at a word boundary. */
export function metaDescription(text, max = 160) {
  if (!text) return ''
  const s = String(text)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (s.length <= max) return s
  return `${s.slice(0, s.lastIndexOf(' ', max - 1)).replace(/[,;:.\s]+$/, '')}…`
}

/**
 * Sets document.title ("<Page title> — <site name>") and moves focus to the <h1>
 * (tabIndex=-1) after a client-side navigation or a language switch (a page load to the other
 * language's URL), so screen readers announce the new page. No focus move on other first loads. While prerendering, it records the
 * title and the description (defaults to the site description) for the page's <head>.
 */
export function usePage(title, description) {
  const headingRef = useRef(null)
  const location = useLocation()
  const { t } = useI18n()
  const head = useContext(HeadContext)
  const site = t('site.name')
  const fullTitle = title ? `${title} — ${site}` : site

  if (head) {
    head.title = fullTitle
    head.description = metaDescription(description || t('site.description'))
  }

  useEffect(() => {
    document.title = fullTitle
  }, [fullTitle])

  useEffect(() => {
    try {
      if (sessionStorage.getItem(FOCUS_AFTER_SWITCH)) {
        sessionStorage.removeItem(FOCUS_AFTER_SWITCH)
        headingRef.current?.focus()
      }
    } catch {
      /* storage unavailable */
    }
  }, [])

  useEffect(() => {
    if (location.key !== 'default' && !location.hash) {
      headingRef.current?.focus()
    }
  }, [location.key, location.hash])

  return headingRef
}
