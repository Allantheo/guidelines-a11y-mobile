import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react'

const KEY = 'platform'
const PlatformContext = createContext(null)

/** Selected platform (iOS / Android), shared by the catalog preview and component pages, kept between visits. */
export function PlatformProvider({ children }) {
  // Prerendered pages show iOS; the stored choice is applied during hydration, before the first paint.
  const [platform, setPlatformState] = useState('ios')
  useLayoutEffect(() => {
    try {
      const v = localStorage.getItem(KEY)
      if (v === 'ios' || v === 'android') setPlatformState(v)
    } catch {
      /* storage unavailable */
    }
  }, [])
  const setPlatform = useCallback((v) => {
    setPlatformState(v)
    try {
      localStorage.setItem(KEY, v)
    } catch {
      /* ignore */
    }
  }, [])
  const value = useMemo(() => ({ platform, setPlatform }), [platform, setPlatform])
  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>
}

export function usePlatform() {
  const ctx = useContext(PlatformContext)
  if (!ctx) throw new Error('usePlatform must be used inside <PlatformProvider>')
  return ctx
}

export const SCREEN_READER = { ios: 'voiceOver', android: 'talkBack' }
