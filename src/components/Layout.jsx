import { useState } from 'react'
import { Link, Outlet } from 'react-router'
import Sidebar from './Sidebar.jsx'

export default function Layout() {
  const [platform, setPlatform] = useState('all')

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-blue-800 focus:shadow-lg"
      >
        Aller au contenu
      </a>

      <header className="sticky top-0 z-40 border-b border-slate-300 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded text-lg font-bold text-slate-900 no-underline hover:underline"
          >
            <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8 shrink-0">
              <rect width="32" height="32" rx="7" fill="#1d4ed8" />
              <circle cx="16" cy="8" r="3" fill="#fff" />
              <path d="M8 12h16v2.5h-5.5V26h-2.5v-6h0v6h-2.5V14.5H8z" fill="#fff" />
            </svg>
            Guidelines a11y mobile
          </Link>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row">
        <Sidebar platform={platform} onPlatformChange={setPlatform} />

        <main id="contenu" className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
          <Outlet />
        </main>
      </div>

      <footer className="border-t border-slate-300 bg-slate-50">
        <p className="mx-auto max-w-7xl px-4 py-6 text-sm text-slate-700 sm:px-6">
          Projet de référence interne. Sources : Apple Human Interface Guidelines, Material Design, W3C WCAG 2.2.
        </p>
      </footer>
    </div>
  )
}
