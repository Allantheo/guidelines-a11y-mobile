import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

const SITE = 'Guidelines a11y mobile'

/**
 * Met à jour document.title et, après une navigation côté client,
 * déplace le focus sur le <h1> (tabIndex=-1) pour que les lecteurs d'écran
 * annoncent la nouvelle page. Au premier chargement (location.key === 'default'),
 * le focus n'est pas déplacé.
 */
export function usePage(title) {
  const headingRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    document.title = title ? `${title} — ${SITE}` : SITE
  }, [title])

  useEffect(() => {
    if (location.key !== 'default' && !location.hash) {
      headingRef.current?.focus()
    }
  }, [location.key, location.hash])

  return headingRef
}
