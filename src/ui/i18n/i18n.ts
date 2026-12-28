import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import { en, enTuning } from './en.ts'
import { pl, plTuning } from './pl.ts'

export type Language = 'en' | 'pl'

const STORAGE_KEY = 'language'

function readChosenLanguage(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function rememberLanguage(language: Language) {
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch (error) {
    console.warn('The language was not remembered', error)
  }
}

function preferredLanguage(): Language {
  const chosen = readChosenLanguage()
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
  rememberLanguage(language)
  await i18next.changeLanguage(language)
}

i18next.on('languageChanged', showLanguage)

await i18next.use(initReactI18next).init({
  lng: preferredLanguage(),
  fallbackLng: 'en',
  resources: {
    en: { translation: import.meta.env.DEV ? { ...en, tuning: enTuning } : en },
    pl: { translation: import.meta.env.DEV ? { ...pl, tuning: plTuning } : pl },
  },
  interpolation: { escapeValue: false },
})

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en & { tuning: typeof enTuning } }
  }
}
