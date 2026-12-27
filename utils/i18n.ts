import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { en, tg } from '@/utils/translations'

const savedLanguage = typeof window === 'undefined' ? null : localStorage.getItem('tasky-language')
const language = savedLanguage === 'en' || savedLanguage === 'tg' ? savedLanguage : 'ru'

if (typeof window !== 'undefined') document.documentElement.lang = language

i18n.on('languageChanged', (language) => {
  if (typeof window === 'undefined') return
  document.documentElement.lang = language
  localStorage.setItem('tasky-language', language)
})

void i18n.use(initReactI18next).init({
  lng: language,
  fallbackLng: 'ru',
  supportedLngs: ['ru', 'en', 'tg'],
  resources: {
    ru: { translation: {} },
    en: { translation: en },
    tg: { translation: tg },
  },
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
})

export default i18n
