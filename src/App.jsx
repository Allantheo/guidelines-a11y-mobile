import { Routes, Route } from 'react-router'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Fiche from './pages/Fiche.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="fiches/:slug" element={<Fiche />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
