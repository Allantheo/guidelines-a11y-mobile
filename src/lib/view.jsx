import { createContext, useContext, useMemo, useState } from 'react'

const VIEWS = ['summary', 'design', 'dev', 'qa', 'all']
const ViewContext = createContext(null)

/**
 * Audience view of component pages (Summary / Design / Development / QA / All).
 * Not kept between visits: every component page opens on Summary (the page resets it on mount;
 * a deep link to a section outside the summary opens All instead).
 */
export function ViewProvider({ children }) {
  const [view, setView] = useState('summary')
  const value = useMemo(() => ({ view, setView }), [view])
  return <ViewContext.Provider value={value}>{children}</ViewContext.Provider>
}

export function useView() {
  const ctx = useContext(ViewContext)
  if (!ctx) throw new Error('useView must be used inside <ViewProvider>')
  return ctx
}

export { VIEWS }
