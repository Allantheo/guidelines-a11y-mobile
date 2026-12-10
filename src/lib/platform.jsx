import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'platform'
const PlatformContext = createContext(null)

/** Selected platform (iOS / Android), shared by the catalog preview and component pages, kept between visits. */
export function PlatformProvider({ children }) {
  const [platform, setPlatform] = useState(() => {
    try {
      const v = localStorage.getItem(KEY)
      if (v === 'ios' || v === 'android') return v
    } catch {
      /* storage unavailable */
    }
    return 'ios'
  })
  useEffect(() => {
    try {
      localStorage.setItem(KEY, platform)
    } catch {
      /* ignore */
    }
  }, [platform])
  const value = useMemo(() => ({ platform, setPlatform }), [platform])
  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>
}

export function usePlatform() {
  const ctx = useContext(PlatformContext)
  if (!ctx) throw new Error('usePlatform must be used inside <PlatformProvider>')
  return ctx
}

export const SCREEN_READER = { ios: 'voiceOver', android: 'talkBack' }
