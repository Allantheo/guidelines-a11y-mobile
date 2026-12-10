import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'
import { I18nProvider } from './i18n/I18nProvider.jsx'
import { PlatformProvider } from './lib/platform.jsx'
import { ViewProvider } from './lib/view.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
      <I18nProvider>
        <PlatformProvider>
          <ViewProvider>
            <App />
          </ViewProvider>
        </PlatformProvider>
      </I18nProvider>
    </BrowserRouter>
  </StrictMode>,
)
