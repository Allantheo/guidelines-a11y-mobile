import { usePage } from '../lib/usePage.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import HeroIllustration from '../components/HeroIllustration.jsx'
import Catalog from '../components/Catalog.jsx'
import { UiIcon } from '../components/Icons.jsx'

export default function Home() {
  const { t } = useI18n()
  const h1Ref = usePage(null, t('hero.subtitle'))

  return (
    <>
      {/* Only the decorative glow is clipped; the hero content is never cut off (WCAG 1.4.4, 1.4.10). */}
      <div className="relative">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 border-b border-line bg-white" />
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.1fr_1fr] md:py-20 lg:px-8">
          <div className="@container min-w-0">
            <p className="eyebrow inline-flex max-w-full items-center gap-2">
              <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent text-on-accent">
                <UiIcon name="sparkle" className="size-4" />
              </span>
              <span className="min-w-0 [overflow-wrap:anywhere]">{t('hero.eyebrow')}</span>
            </p>
            <h1
              ref={h1Ref}
              tabIndex={-1}
              className="mt-6 text-[clamp(2.5rem,5.5vw,4.25rem)] font-extrabold leading-[1.02] tracking-[-0.04em] [overflow-wrap:anywhere]"
            >
              {t('hero.titleBefore')}{' '}
              <span className="relative inline-block max-w-full sm:whitespace-nowrap">
                <span className="relative z-10">{t('hero.titleHighlight')}</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 24"
                  preserveAspectRatio="none"
                  className="hidden"
                >
                  <path d="M4 15c60-9 140-12 292-6l-2 9C150 11 70 14 6 22z" fill="var(--color-accent)" />
                </svg>
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted">{t('hero.subtitle')}</p>
          </div>
          <div className="hidden md:block">
            <HeroIllustration />
          </div>
        </div>
      </div>
      <Catalog />
    </>
  )
}
