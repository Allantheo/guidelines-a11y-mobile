import { usePage } from '../lib/usePage.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import HeroIllustration from '../components/HeroIllustration.jsx'
import Catalog from '../components/Catalog.jsx'
import { UiIcon } from '../components/Icons.jsx'

export default function Home() {
  const h1Ref = usePage(null)
  const { t } = useI18n()

  return (
    <>
      {/* Only the decorative glow is clipped; the hero content is never cut off (WCAG 1.4.4, 1.4.10). */}
      <div className="relative">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(60rem_30rem_at_70%_30%,var(--color-glow),transparent_70%)]" />
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.1fr_1fr] md:py-20 lg:px-8">
          <div className="@container min-w-0">
            <p className="eyebrow inline-flex max-w-full items-center gap-2 text-ink">
              <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-accent-edge bg-accent">
                <UiIcon name="sparkle" className="size-4" />
              </span>
              <span className="min-w-0 [overflow-wrap:anywhere]">{t('hero.eyebrow')}</span>
            </p>
            <h1
              ref={h1Ref}
              tabIndex={-1}
              className="mt-6 text-[min(clamp(2.75rem,7vw,5.5rem),12vw,17cqi)] font-extrabold leading-[0.95] tracking-[-0.045em] [overflow-wrap:anywhere]"
            >
              {t('hero.titleBefore')}{' '}
              <span className="relative inline-block max-w-full sm:whitespace-nowrap">
                <span className="relative z-10">{t('hero.titleHighlight')}</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 24"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1 left-0 z-0 h-[0.32em] w-full"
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
