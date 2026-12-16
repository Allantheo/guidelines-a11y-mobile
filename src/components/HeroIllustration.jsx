import { useI18n } from '../i18n/I18nProvider.jsx'
import { UiIcon } from './Icons.jsx'

/** Decorative phone illustration: hidden from assistive technologies, no information of its own. */
export default function HeroIllustration() {
  const { t } = useI18n()
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-[5/4] w-full max-w-[34rem] select-none">
      <svg viewBox="0 0 500 400" className="absolute inset-0 size-full" fill="none">
        <ellipse cx="250" cy="200" rx="200" ry="150" stroke="var(--color-line)" strokeWidth="1" />
        <ellipse cx="250" cy="200" rx="140" ry="185" stroke="var(--color-line)" strokeWidth="1" />
        <path d="M425 70c10-8 18-6 22 2m-6-12 8 10-12 4" stroke="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* Phone */}
      <div className="absolute left-1/2 top-1/2 h-[86%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-[2rem] border border-line-strong bg-white p-[7%] shadow-[0_24px_48px_-28px_rgb(20_24_31/0.35)]">
        <div className="mx-auto h-3 w-1/3 rounded-full bg-ink" />
        <p className="mt-[16%] text-[clamp(0.65rem,1.6vw,0.95rem)] font-extrabold">{t('hero.phone.title')}</p>
        <div className="mt-[10%] h-[11%] rounded-lg border border-line-strong" />
        <div className="mt-[7%] h-[11%] rounded-lg border border-line-strong" />
        <div className="mt-[12%] flex h-[11%] items-center justify-center rounded-lg bg-accent text-on-accent text-[clamp(0.55rem,1.3vw,0.8rem)] font-extrabold">
          {t('hero.phone.button')}
        </div>
      </div>

      {/* Floating chips */}
      <div className="absolute left-0 top-[18%] flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-[clamp(0.6rem,1.4vw,0.85rem)] font-bold shadow-[0_8px_20px_-12px_rgb(20_24_31/0.35)]">
        <span className="inline-flex size-6 items-center justify-center rounded-md bg-ink text-white">
          <UiIcon name="speaker" className="size-4" />
        </span>
        {t('hero.chip.voiceover')}
        <span className="rounded-md bg-ok-soft px-1.5 text-[0.85em] text-ok">{t('hero.chip.on')}</span>
      </div>
      <div className="absolute bottom-[22%] right-0 flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-[clamp(0.6rem,1.4vw,0.85rem)] font-bold shadow-[0_8px_20px_-12px_rgb(20_24_31/0.35)]">
        <span className="inline-block size-5 rounded-md border-2 border-focus" />
        {t('hero.chip.focus')}
      </div>
    </div>
  )
}
