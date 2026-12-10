import { Link } from 'react-router'
import { usePage } from '../lib/usePage.js'
import { useI18n } from '../i18n/I18nProvider.jsx'

export default function NotFound() {
  const { t } = useI18n()
  const h1Ref = usePage(t('notFound.title'))
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <h1 ref={h1Ref} tabIndex={-1} className="text-5xl font-extrabold tracking-tight">
        {t('notFound.title')}
      </h1>
      <p className="mt-4 text-lg text-muted">{t('notFound.text')}</p>
      <p className="mt-6">
        <Link to="/" className="inline-flex min-h-11 items-center font-bold underline">
          {t('notFound.back')}
        </Link>
      </p>
    </div>
  )
}
