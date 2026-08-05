import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import hu from './locales/hu'

// Single-language (Hungarian) for now, but wired through i18next exactly like the
// ECA site so a second language is a one-file add: drop `./locales/en`, register
// it below, and surface a switcher. Content keys are NOT strictly typed, so a
// missing key falls back to the key string rather than failing the build.
i18n.use(initReactI18next).init({
  resources: {
    hu: { translation: hu },
  },
  lng: 'hu',
  fallbackLng: 'hu',
  interpolation: {
    escapeValue: false, // React already escapes interpolated values
  },
})

export default i18n
