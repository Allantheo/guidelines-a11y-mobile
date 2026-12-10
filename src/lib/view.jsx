import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'audience'
const VIEWS = ['design', 'dev', 'qa', 'all']
const ViewContext = createContext(null)

/** Audience view of component pages (Design / Development / QA / All), kept between visits. Default: All. */
export function ViewProvider({ children }) {
  const [view, setView] = useState(() => {
    try {
      const v = localStorage.getItem(KEY)
      if (VIEWS.includes(v)) return v
    } catch {
      /* storage unavailable */
    }
    return 'all'
  })
  useEffect(() => {
    try {
      localStorage.setItem(KEY, view)
    } catch {
      /* ignore */
    }
  }, [view])
  const value = useMemo(() => ({ view, setView }), [view])
  return <ViewContext.Provider value={value}>{children}</ViewContext.Provider>
}

export function useView() {
  const ctx = useContext(ViewContext)
  if (!ctx) throw new Error('useView must be used inside <ViewProvider>')
  return ctx
}

export { VIEWS }
