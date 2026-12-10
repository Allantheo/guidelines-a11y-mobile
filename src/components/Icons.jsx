/*
 * Decorative icons only: every icon is aria-hidden. The meaning is always carried by text next to it.
 * Component icons are keyed by the "icon" field of the data (unknown keys fall back to a generic shape).
 */

function Svg({ children, className = 'size-6', strokeWidth = 1.8 }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  )
}

const COMPONENT_PATHS = {
  button: (
    <>
      <rect x="3" y="7.5" width="18" height="9" rx="4.5" />
      <path d="M9 12h6" />
    </>
  ),
  'text-field': (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M7 9.5h10M7 13h6M7 16h3" />
    </>
  ),
  toggle: (
    <>
      <rect x="2.5" y="7" width="19" height="10" rx="5" />
      <circle cx="16.5" cy="12" r="3" />
    </>
  ),
  'tab-bar': (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M3 15h18M7.5 17v0M12 17v0M16.5 17v0" />
    </>
  ),
  modal: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <rect x="6.5" y="7" width="11" height="10" rx="2" />
    </>
  ),
  list: (
    <>
      <path d="M9 7h11M9 12h11M9 17h11" />
      <circle cx="4.5" cy="7" r="1" />
      <circle cx="4.5" cy="12" r="1" />
      <circle cx="4.5" cy="17" r="1" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="9" cy="9.5" r="1.8" />
      <path d="m4 18 5.5-5 4 3.5L16 14l4 4" />
    </>
  ),
  header: <path d="M6 5v14M18 5v14M6 12h12" />,
  'progress-indicator': (
    <>
      <rect x="3" y="9" width="18" height="6" rx="3" />
      <path d="M6 12h7" strokeWidth="3" />
    </>
  ),
  toast: (
    <>
      <rect x="3" y="12" width="18" height="8" rx="3" />
      <path d="M7 16h10M8 4.5l4 4 4-4" />
    </>
  ),
}

export function ComponentIcon({ name, className }) {
  return <Svg className={className}>{COMPONENT_PATHS[name] ?? <rect x="4" y="4" width="16" height="16" rx="4" />}</Svg>
}

const UI_PATHS = {
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  sparkle: <path d="M12 3.5 13.8 10l6.7 2-6.7 2L12 20.5 10.2 14l-6.7-2 6.7-2z" />,
  role: <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />,
  name: (
    <>
      <path d="M3.5 12.5 11 5h8v8l-7.5 7.5a1.5 1.5 0 0 1-2 0l-6-6a1.5 1.5 0 0 1 0-2Z" />
      <circle cx="15" cy="9" r="1.2" />
    </>
  ),
  focus: (
    <>
      <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  speaker: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.6 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.9-1.1 1.6v.4M12 16.8v.2" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
}

export function UiIcon({ name, className = 'size-5', strokeWidth }) {
  return (
    <Svg className={className} strokeWidth={strokeWidth}>
      {UI_PATHS[name]}
    </Svg>
  )
}
