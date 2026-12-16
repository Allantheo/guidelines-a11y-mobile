import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react'

const KEY = 'platform'
const PlatformContext = createContext(null)
const STORED = ['ios', 'android']

/**
 * Platform selector of component pages: iOS, Android or Both. Only iOS / Android are kept between visits,
 * so a page never opens on the differences-only view.
 * - `selection`: what the selector shows ('ios' | 'android' | 'both');
 * - `platform`: the platform the content uses ('ios' | 'android'): the selection, or under Both the last
 *   single platform chosen (iOS by default), so leaving Both returns to it.
 */
export function PlatformProvider({ children }) {
  // Prerendered pages show iOS; the stored choice is applied during hydration, before the first paint.
  const [selection, setSelection] = useState('ios')
  const [platform, setSingle] = useState('ios')
  const apply = useCallback((v) => {
    setSelection(v)
    if (v !== 'both') setSingle(v)
  }, [])
  useLayoutEffect(() => {
    try {
      const v = localStorage.getItem(KEY)
      if (STORED.includes(v)) apply(v)
    } catch {
      /* storage unavailable */
    }
  }, [apply])
  const setPlatform = useCallback(
    (v) => {
      apply(v)
      if (v === 'both') return
      try {
        localStorage.setItem(KEY, v)
      } catch {
        /* ignore */
      }
    },
    [apply],
  )
  const value = useMemo(() => ({ platform, selection, setPlatform }), [platform, selection, setPlatform])
  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>
}

export function usePlatform() {
  const ctx = useContext(PlatformContext)
  if (!ctx) throw new Error('usePlatform must be used inside <PlatformProvider>')
  return ctx
}

export const SCREEN_READER = { ios: 'voiceOver', android: 'talkBack' }
