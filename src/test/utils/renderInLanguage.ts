import { createInstance } from 'i18next'
import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { en } from '../../ui/i18n/en.ts'
import { pl } from '../../ui/i18n/pl.ts'

export async function renderInLanguage(
  language: 'en' | 'pl',
  element: ReactElement,
): Promise<string> {
  const i18n = createInstance()
  await i18n.use(initReactI18next).init({
    lng: language,
    resources: { en: { translation: en }, pl: { translation: pl } },
    interpolation: { escapeValue: false },
  })
  return renderToStaticMarkup(createElement(I18nextProvider, { i18n }, element))
}
