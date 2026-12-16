#!/usr/bin/env node
/**
 * Prerenders every page in both languages after `vite build` (client) and `vite build --ssr` (dist-server/).
 * English at the site root, French under /fr/. Routes come from the data (src/entry-server.jsx), so a new
 * component or criterion file gets its pages automatically. Each page gets the rendered HTML (hydrated by
 * src/main.jsx), <html lang>, its <title>, meta description, Open Graph tags, a canonical link and
 * hreflang alternates (en, fr, x-default = en). Only the English home redirects to /fr/, when French was saved
 * with the language switch (never on other pages, never from the browser language).
 * Also writes 404.html (empty shell: unknown paths render the Not found page in the browser) and static
 * redirects for legacy French links.
 * SITE_URL (absolute site URL with its base path) is used for canonical, hreflang and og:url; by default
 * https://<owner>.github.io<base> on GitHub Actions, http://localhost:4173<base> otherwise.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

process.env.NODE_ENV ||= 'production' // production React build for the server render
const ROOT = new URL('..', import.meta.url).pathname
const DIST = join(ROOT, 'dist')
const SERVER = join(ROOT, 'dist-server', 'entry-server.js')
const { render, routes, LANGS, LANG_KEY, pathInLang } = await import(pathToFileURL(SERVER).href)

const BASE = pathInLang('en', '/') // "/" or "/<repo>/"
const owner = process.env.GITHUB_REPOSITORY_OWNER
const SITE_URL = (
  process.env.SITE_URL || (owner ? `https://${owner.toLowerCase()}.github.io${BASE}` : `http://localhost:4173${BASE}`)
).replace(/\/?$/, '/')
const absolute = (path) => new URL(path.slice(BASE.length), SITE_URL).href

const template = readFileSync(join(DIST, 'index.html'), 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const OG_LOCALE = { en: 'en_US', fr: 'fr_FR' }

const write = (path, html) => {
  const file = join(DIST, path.slice(BASE.length), 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}

// 404.html first, from the untouched template (dist/index.html is overwritten by the English home below).
writeFileSync(join(DIST, '404.html'), template)

let count = 0
for (const route of routes) {
  const alternates = LANGS.map((l) => [l, absolute(pathInLang(l, route))])
  for (const lang of LANGS) {
    const { html, head, url } = render(lang, route)
    if (!html.includes('<h1')) throw new Error(`${url}: no <h1> rendered`)
    const tags = [
      `<link rel="canonical" href="${esc(absolute(url))}" />`,
      ...alternates.map(([l, href]) => `<link rel="alternate" hreflang="${l}" href="${esc(href)}" />`),
      `<link rel="alternate" hreflang="x-default" href="${esc(alternates.find(([l]) => l === 'en')[1])}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="${esc(head.title.split(' — ').pop())}" />`,
      `<meta property="og:title" content="${esc(head.title)}" />`,
      `<meta property="og:description" content="${esc(head.description)}" />`,
      `<meta property="og:url" content="${esc(absolute(url))}" />`,
      `<meta property="og:locale" content="${OG_LOCALE[lang]}" />`,
    ]
    if (route === '/' && lang === 'en') {
      const fr = JSON.stringify(pathInLang('fr', '/'))
      tags.unshift(`<script>try{if(localStorage.getItem(${JSON.stringify(LANG_KEY)})==='fr')location.replace(${fr}+location.hash)}catch(e){}</script>`)
    }
    const page = template
      .replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(head.title)}</title>`)
      .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(head.description)}" />`)
      .replace('</head>', `    ${tags.join('\n    ')}\n  </head>`)
      .replace('<div id="root"></div>', `<div id="root">${html}</div>`)
    write(url, page)
    count++
  }
}

// Legacy French-only links (the former "fiches"): static redirects that work before any script runs.
const LEGACY = { '/fiches/zones-tactiles': { lang: 'fr', to: '/components/button', hash: '#wcag-2-5-8' } }
for (const [from, { lang, to, hash }] of Object.entries(LEGACY)) {
  const target = `${pathInLang(lang, to)}${hash}`
  const page = `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="robots" content="noindex" />
    <link rel="canonical" href="${esc(absolute(pathInLang(lang, to)))}" />
    <meta http-equiv="refresh" content="0; url=${esc(target)}" />
    <title>${esc(target)}</title>
    <script>location.replace(${JSON.stringify(target)})</script>
  </head>
  <body><p><a href="${esc(target)}">${esc(target)}</a></p></body>
</html>
`
  for (const l of LANGS) write(pathInLang(l, from), page)
}

rmSync(join(ROOT, 'dist-server'), { recursive: true, force: true })
console.log(`prerendered ${count} pages (${routes.length} routes × ${LANGS.length} languages), site ${SITE_URL}`)
