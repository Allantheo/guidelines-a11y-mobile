import { I18nProvider } from './i18n/I18nProvider.jsx'
import { PlatformProvider } from './lib/platform.jsx'
import { ViewProvider } from './lib/view.jsx'

/** Context providers shared by the browser entry (main.jsx) and the prerender entry (entry-server.jsx). */
export default function Providers({ lang, children }) {
  return (
    <I18nProvider lang={lang}>
      <PlatformProvider>
        <ViewProvider>{children}</ViewProvider>
      </PlatformProvider>
    </I18nProvider>
  )
}
