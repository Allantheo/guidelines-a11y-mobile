import { Navigate, Routes, Route } from 'react-router'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import ComponentPage from './pages/Component.jsx'
import About from './pages/About.jsx'
import WcagList from './pages/WcagList.jsx'
import WcagCriterion from './pages/WcagCriterion.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="components/:id" element={<ComponentPage />} />
        <Route path="wcag" element={<WcagList />} />
        <Route path="wcag/:sc" element={<WcagCriterion />} />
        <Route path="about" element={<About />} />
        {/* Former legacy page: its topic (touch targets) now lives in the button page, WCAG 2.5.8 */}
        <Route path="fiches/zones-tactiles" element={<Navigate replace to="/components/button#wcag-2-5-8" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
