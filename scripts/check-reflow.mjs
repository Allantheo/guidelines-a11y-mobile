#!/usr/bin/env node
/**
 * Reflow and text-resize check (WCAG 1.4.10, 1.4.4), in English and French, with both annotation
 * layers on the button page, at 320, 390, 768 and 1280 px, and at 320, 390 and 768 px with
 * html { font-size: 200% } (the UI is sized in rem, so this behaves like the browser's text-size setting).
 * A check fails when
 *  - document.documentElement.scrollWidth > the viewport width, or
 *  - any visible text, or any control, extends beyond an ancestor whose overflow is hidden or clip
 *    (it would be cut off). Visually hidden text (.sr-only, 1 × 1 px clipped boxes) is ignored.
 *
 * No dependency: drives an installed Chrome through the DevTools protocol (Node 22+ for WebSocket).
 * Usage: npm run dev   (in another terminal), then   npm run check:reflow [-- <base-url>]
 * Env: CHROME=<path to Chrome/Chromium> if it is not in the default macOS location.
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const BASE = (process.argv[2] || 'http://localhost:5173').replace(/\/$/, '')
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PAGES = ['/', '/components/button', '/about', '/not-a-page']
const SIZES = [[320, 1], [390, 1], [768, 1], [1280, 1], [320, 2], [390, 2], [768, 2]] // [width, text zoom]
const LANGS = ['fr', 'en']

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const profile = mkdtempSync(join(tmpdir(), 'reflow-'))
const port = 9300 + Math.floor(Math.random() * 500)
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })

let targets
for (let i = 0; i < 50 && !targets; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json() } catch { await sleep(200) }
}
if (!targets) { console.error(`Chrome did not start (${CHROME}). Set CHROME=<path>.`); process.exit(2) }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const pending = new Map()
ws.onmessage = (m) => { const d = JSON.parse(m.data); pending.get(d.id)?.(d); pending.delete(d.id) }
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value

// Instant scrolling, so measurements are not taken mid-animation.
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })

// Runs in the page: text runs and controls cut off by an overflow: hidden / clip ancestor.
const CLIPPED = `(() => {
  const srOnly = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const r = e.getBoundingClientRect(); const c = getComputedStyle(e)
    if ((r.width <= 1 || r.height <= 1) && c.overflow !== 'visible') return true; if (c.clip && c.clip !== 'auto') return true } return false }
  const clippers = (el) => { const out = []; for (let e = el.parentElement; e && e !== document.documentElement; e = e.parentElement) { const c = getComputedStyle(e)
    if (/hidden|clip/.test(c.overflowX) || /hidden|clip/.test(c.overflowY)) out.push(e) } return out }
  const outside = (r, e) => { const b = e.getBoundingClientRect(); return r.right > b.right + 1 || r.left < b.left - 1 || r.bottom > b.bottom + 1 || r.top < b.top - 1 }
  const found = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let n; (n = walker.nextNode()); ) {
    const el = n.parentElement
    if (!n.textContent.trim() || !el || srOnly(el)) continue
    const range = document.createRange(); range.selectNodeContents(n)
    const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0)
    if (!rects.length) continue
    const cut = clippers(el).find((c) => rects.some((r) => outside(r, c)))
    if (cut) found.push('text "' + n.textContent.trim().slice(0, 40) + '" cut by <' + cut.tagName.toLowerCase() + ' class="' + String(cut.className).slice(0, 40) + '">')
  }
  for (const el of document.querySelectorAll('a[href], button, input, select, textarea, summary, label')) {
    const r = el.getBoundingClientRect(); if (!r.width || srOnly(el)) continue
    const cut = clippers(el).find((c) => outside(r, c))
    if (cut) found.push('control <' + el.tagName.toLowerCase() + '> "' + el.textContent.trim().slice(0, 30) + '" cut by <' + cut.tagName.toLowerCase() + '>')
  }
  return [...new Set(found)]
})()`

let failures = 0, checks = 0
for (const lang of LANGS) {
  for (const path of PAGES) {
    for (const [width, zoom] of SIZES) {
      for (const layer of path.includes('/components/') ? ['focus', 'both'] : [null]) {
        await send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: false })
        await send('Page.navigate', { url: `${BASE}/` })
        await sleep(300)
        await evaluate(`localStorage.setItem('lang', '${lang}')`)
        await send('Page.navigate', { url: BASE + path })
        await sleep(900)
        // Text zoom: the UI is sized in rem, so a larger root font size behaves like the browser's text-size setting.
        if (zoom !== 1) await evaluate(`document.documentElement.style.fontSize = '${zoom * 100}%'`)
        if (layer === 'both') await evaluate(`[...document.querySelectorAll('input[type=radio]')].at(-1)?.click()`)
        await sleep(200)
        const { sw, vw } = await evaluate('({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth })')
        const clipped = await evaluate(CLIPPED)
        const ok = sw <= vw && clipped.length === 0
        checks++
        if (!ok) failures++
        console.log(`${ok ? 'ok  ' : 'FAIL'} ${lang} ${path.padEnd(19)} ${String(width).padStart(4)} px${zoom !== 1 ? ` ${zoom * 100}% text` : '         '}${layer ? ` layer:${layer}` : ''}  scrollWidth=${sw} viewport=${vw}  clipped=${clipped.length}`)
        for (const c of clipped.slice(0, 6)) console.log(`       ${c}`)
        if (clipped.length > 6) console.log(`       … ${clipped.length - 6} more`)
      }
    }
  }
}
ws.close()
chrome.kill()
await sleep(300)
rmSync(profile, { recursive: true, force: true })
console.log(`\n${checks} checks, ${failures} failure(s)`)
process.exit(failures ? 1 : 0)
