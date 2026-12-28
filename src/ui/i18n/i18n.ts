import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import { en } from './en.ts'
import { pl } from './pl.ts'

export type Language = 'en' | 'pl'

const STORAGE_KEY = 'language'

function preferredLanguage(): Language {
  const chosen = localStorage.getItem(STORAGE_KEY)
  if (chosen === 'en' || chosen === 'pl') {
    return chosen
  }
  return navigator.language.toLowerCase().startsWith('pl') ? 'pl' : 'en'
}

function showLanguage(language: string) {
  document.documentElement.lang = language
  document.title = i18next.t('title')
}

export async function chooseLanguage(language: Language) {
  localStorage.setItem(STORAGE_KEY, language)
  await i18next.changeLanguage(language)
}

i18next.on('languageChanged', showLanguage)

await i18next.use(initReactI18next).init({
  lng: preferredLanguage(),
  fallbackLng: 'en',
  resources: { en: { translation: en }, pl: { translation: pl } },
  interpolation: { escapeValue: false },
})

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en }
  }
}
