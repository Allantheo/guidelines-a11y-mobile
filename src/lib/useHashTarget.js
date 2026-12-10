import { useLayoutEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'

/**
 * Old hash ids (data field names used by earlier versions of the component page) → current ids.
 * A path means the content moved to another page.
 */
const ALIASES = {
  annotatedExample: 'example',
  navigationFocus: 'navigation-focus',
  screenReader: 'screen-reader',
  commonMistakes: 'mistakes',
  conflicts: '/about#conflicts',
  gaps: '/about#gaps',
  sources: '/about#sources',
}
export const resolveHashAlias = (id) => ALIASES[id] ?? id

/** Scrolls to an element and moves focus to it (anchor targets carry tabIndex=-1). Returns false if missing. */
export function goToTarget(id, { focus = true, instant = false } = {}) {
  const el = document.getElementById(id)
  if (!el) return false
  el.scrollIntoView({ block: 'start', behavior: instant ? 'instant' : 'auto' })
  if (focus) el.focus({ preventScroll: true })
  return true
}

/**
 * Lands on the element named by the URL hash, on first load and on every in-page navigation.
 * After the content has rendered, it keeps re-landing on the target frame by frame until its
 * position is stable (late rendering), then once more when web fonts and the page have loaded.
 * It stops as soon as the user scrolls on their own. The sticky header is handled by
 * scroll-padding-top in index.css.
 */
export function useHashTarget() {
  const { pathname, hash, key } = useLocation()
  const navigate = useNavigate()

  useLayoutEffect(() => {
    if (!hash) return
    const raw = decodeURIComponent(hash.slice(1))
    const alias = resolveHashAlias(raw)
    if (alias !== raw) {
      navigate(alias.startsWith('/') ? alias : { pathname, hash: `#${alias}` }, { replace: true })
      return
    }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

    let stopped = false
    let focused = false
    let frames = 0
    let stableFrames = 0
    let lastTop = null
    let raf = 0
    const stop = () => {
      stopped = true
      cancelAnimationFrame(raf)
    }
    const userEvents = ['wheel', 'touchstart', 'keydown', 'pointerdown']
    userEvents.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }))

    const land = () => {
      if (stopped) return
      const el = document.getElementById(raw)
      if (el) {
        goToTarget(raw, { focus: !focused, instant: true })
        focused = true
        const top = el.getBoundingClientRect().top
        stableFrames = lastTop !== null && Math.abs(top - lastTop) < 1 ? stableFrames + 1 : 0
        lastTop = top
      }
      frames += 1
      if (stableFrames < 5 && frames < 120) raf = requestAnimationFrame(land)
    }
    land()

    const again = () => {
      if (stopped) return
      goToTarget(raw, { focus: false, instant: true })
    }
    document.fonts?.ready.then(again)
    if (document.readyState !== 'complete') window.addEventListener('load', again, { once: true })

    return () => {
      stop()
      userEvents.forEach((e) => window.removeEventListener(e, stop))
      window.removeEventListener('load', again)
    }
  }, [pathname, hash, key, navigate])
}
