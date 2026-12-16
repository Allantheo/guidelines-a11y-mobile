import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'
import Providers from './Providers.jsx'
import { langFromPath } from './i18n/I18nProvider.jsx'
import './index.css'

// English at the site root, French under /fr/: the router basename carries the language, so every link stays in it.
const { lang, basename } = langFromPath(window.location.pathname)

const app = (
  <StrictMode>
    <BrowserRouter basename={basename}>
      <Providers lang={lang}>
        <App />
      </Providers>
    </BrowserRouter>
  </StrictMode>
)

// Known routes are prerendered at build time (scripts/prerender.mjs): hydrate them. 404.html is an empty shell.
const root = document.getElementById('root')
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
