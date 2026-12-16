import { useI18n } from '../i18n/I18nProvider.jsx'

/* One phone-sized layer, drawn flat and laid down by an isometric projection. */
const W = 172
const H = 312
const COS = 0.866
const LEFT = 234 - ((W - H) * COS) / 2
const iso = (y) => `matrix(${COS} 0.5 ${-COS} 0.5 ${LEFT} ${y})`

function Layer({ y, fill, side, depth, children }) {
  return (
    <>
      {Array.from({ length: depth }, (_, i) => (
        <rect key={i} width={W} height={H} rx="26" fill={side} transform={iso(y + depth - i)} />
      ))}
      <g transform={iso(y)}>
        <rect width={W} height={H} rx="26" fill={fill} />
        {children}
      </g>
    </>
  )
}

function Label({ y, title, text }) {
  const x = LEFT + W * COS
  const cy = y + W / 2
  return (
    <g fill="var(--color-ink)">
      <path d={`M${x + 4} ${cy}h30`} stroke="var(--color-ink)" strokeWidth="1.6" />
      <circle cx={x + 4} cy={cy} r="4" />
      <text x={x + 42} y={cy + 1} fontSize="19" fontWeight="650">
        {title}
      </text>
      <text className="max-xl:hidden" x={x + 42} y={cy + 23} fontSize="16" fill="var(--color-muted)">
        {text}
      </text>
    </g>
  )
}

/**
 * Decorative illustration: a mobile screen split into layers, with accessibility as the base
 * ("accessible by design"). Hidden from assistive technologies, no information of its own.
 * The labels need room: titles from 1024 px, second lines from 1280 px; below, the layers are centred alone.
 */
export default function HeroIllustration() {
  const { t } = useI18n()
  const muted = 'var(--color-line-strong)'
  const accent = 'var(--color-accent)'
  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-[40rem] select-none">
      <svg viewBox="0 0 640 560" className="block h-auto w-full" fill="none" focusable="false">
        <defs>
          <filter id="hero-blur" filterUnits="userSpaceOnUse" x="-40" y="-40" width="720" height="680">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <clipPath id="hero-panel">
            <rect width="640" height="560" rx="28" />
          </clipPath>
        </defs>
        <rect width="640" height="560" rx="28" fill="var(--color-glow)" />
        <g clipPath="url(#hero-panel)">
          <g className="max-lg:translate-x-[85px]">
            <g filter="url(#hero-blur)" opacity="0.28">
              <rect width={W} height={H} rx="26" fill="var(--color-ink)" transform={iso(330)} />
            </g>

            {/* Base: accessibility */}
            <Layer y={296} fill={accent} side="#063c42" depth={16}>
              <circle cx="86" cy="234" r="64" stroke="#fff" strokeWidth="7" />
              <g transform="translate(86 236) scale(0.7)" stroke="#fff" strokeWidth="17" strokeLinecap="round">
                <circle cy="-57" r="15.5" fill="#fff" stroke="none" />
                <path d="M-60-27Q0-11 60-27M-8.5 12-24 63M8.5 12 24 63" />
                <path d="M-17-22h34v38h-34z" fill="#fff" stroke="none" />
              </g>
            </Layer>

            {/* Structure: wireframe */}
            <Layer y={162} fill="#fff" side="#b7cdd1" depth={7}>
              <g stroke={accent} strokeWidth="2.2" strokeDasharray="7 5">
                <rect x="16" y="20" width="140" height="84" rx="10" />
                <rect x="16" y="122" width="140" height="20" rx="6" />
                <rect x="16" y="154" width="98" height="20" rx="6" />
                <rect x="16" y="192" width="140" height="38" rx="10" />
                <rect x="16" y="250" width="140" height="42" rx="12" />
              </g>
            </Layer>

            {/* Interface: finished screen */}
            <Layer y={28} fill="#fff" side="var(--color-ink)" depth={12}>
              <rect x="16" y="20" width="140" height="84" rx="10" fill="#b9d6d8" />
              <circle cx="122" cy="48" r="13" fill="#e4673a" />
              <path d="M16 94V84l38-34 32 30 18-14 52 32v-4a10 10 0 0 1-10 10H26a10 10 0 0 1-10-10z" fill={accent} />
              <rect x="16" y="124" width="124" height="14" rx="7" fill="var(--color-ink)" />
              <rect x="16" y="150" width="92" height="10" rx="5" fill="#9aa5b3" />
              <rect x="16" y="192" width="140" height="38" rx="10" stroke={muted} strokeWidth="2" />
              <rect x="28" y="206" width="64" height="10" rx="5" fill="#9aa5b3" />
              <rect x="16" y="250" width="140" height="42" rx="12" fill={accent} />
              <rect x="56" y="266" width="60" height="10" rx="5" fill="#fff" />
            </Layer>
          </g>

          <g className="max-lg:hidden">
            <Label y={28} title={t('hero.layer.interface')} text={t('hero.layer.interfaceText')} />
            <Label y={162} title={t('hero.layer.structure')} text={t('hero.layer.structureText')} />
            <Label y={296} title={t('hero.layer.accessibility')} text={t('hero.layer.accessibilityText')} />
          </g>
        </g>
      </svg>
    </div>
  )
}
