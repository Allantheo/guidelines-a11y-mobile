/**
 * Prerender entry, built with `vite build --ssr` and used by scripts/prerender.mjs.
 * Renders one route in one language and returns its HTML and head data (title, description).
 */
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App.jsx'
import Providers from './Providers.jsx'
import { HeadContext } from './lib/usePage.js'
import { LANG_KEY, LANGS, langFromPath, pathInLang } from './i18n/I18nProvider.jsx'
import { components } from './lib/components.js'
import { criteria } from './lib/wcag.js'
import en from './i18n/en.json'

export { LANG_KEY, LANGS, pathInLang }

/** Router pathnames of every page, generated from the data: adding a JSON file adds its page. */
export const routes = [
  '/',
  '/about',
  '/wcag',
  ...criteria.map((c) => `/wcag/${c.sc}`),
  ...components.map((c) => `/components/${c.id}`),
]

export const siteDescription = en['site.description']

export function render(lang, pathname) {
  const url = pathInLang(lang, pathname)
  const { basename } = langFromPath(url)
  const head = {}
  const html = renderToString(
    <StrictMode>
      <HeadContext.Provider value={head}>
        <StaticRouter basename={basename} location={url}>
          <Providers lang={lang}>
            <App />
          </Providers>
        </StaticRouter>
      </HeadContext.Provider>
    </StrictMode>,
  )
  return { html, head, url }
}
