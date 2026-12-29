// Initialise i18next before anything renders so the first paint is localized.
import './i18n'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ContentContext, loadContent } from './lib/content'
import { applyTheme } from './lib/theme'

const root = createRoot(document.getElementById('root')!)

loadContent().then(
  (content) => {
    applyTheme(content.site.theme)
    root.render(
      <StrictMode>
        <ContentContext value={content}>
          <App />
        </ContentContext>
      </StrictMode>,
    )
  },
  (error) => {
    console.error(error)
    root.render(
      <p className="m-auto max-w-md p-8 text-center">
        Az oldal tartalmát most nem sikerült betölteni.{' '}
        <button type="button" className="font-semibold text-brand-dark underline" onClick={() => location.reload()}>
          Próbáld újra
        </button>
      </p>,
    )
  },
)
