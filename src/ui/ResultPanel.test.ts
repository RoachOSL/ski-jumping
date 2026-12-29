import { createInstance } from 'i18next'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { expect, test } from 'vitest'
import { DEGREE } from '../simulation/exactMath.ts'
import type { JumpExplanation } from '../simulation/explainJump.ts'
import { en } from './i18n/en.ts'
import { pl } from './i18n/pl.ts'
import { ResultPanel } from './ResultPanel.tsx'

const STEADY = { mean: 0, size: 0 }
const UPRIGHT = { mean: 6 * DEGREE, size: 6 * DEGREE }
const TO_THE_LEFT = { mean: -0.6, size: 0.6 }

const explanation: JumpExplanation = {
  result: {
    distance: 100,
    exactDistance: 100,
    landingStyle: 'telemark',
    fallCause: null,
    impactSpeed: 3,
    flightTime: 4,
  },
  takeOffClick: null,
  position: { whole: UPRIGHT, start: UPRIGHT, middle: UPRIGHT, end: UPRIGHT },
  balance: {
    whole: { mean: -0.2, size: 0.35 },
    start: STEADY,
    middle: STEADY,
    end: TO_THE_LEFT,
  },
  metres: {
    inrun: 0,
    takeOff: 0,
    position: -2,
    balance: -7.5,
    landing: 0,
    wind: 0,
  },
  path: [
    { distance: 0, height: 3 },
    { distance: 100, height: 0 },
  ],
  bestPath: [
    { distance: 0, height: 3 },
    { distance: 110, height: 0 },
  ],
}

async function renderPanel(
  language: 'en' | 'pl',
  shown: JumpExplanation = explanation,
) {
  const i18n = createInstance()
  await i18n.use(initReactI18next).init({
    lng: language,
    resources: { en: { translation: en }, pl: { translation: pl } },
    interpolation: { escapeValue: false },
  })
  const panel = createElement(ResultPanel, {
    explanation: shown,
    isRecord: false,
    showsClickMark: false,
    onAgain: () => {},
  })
  return renderToStaticMarkup(createElement(I18nextProvider, { i18n }, panel))
}

test.each([
  {
    language: 'en',
    texts: [
      'on average 6° too upright',
      'too far to the left',
      '-7.5 m',
      'At the end of the flight you leaned too far to the left.',
    ],
  },
  {
    language: 'pl',
    texts: [
      'średnio o 6° za prosto',
      'za bardzo w lewo',
      '-7,5 m',
      'Pod koniec lotu przechył w lewo był za duży.',
    ],
  },
] as const)('explains the flight in $language', async ({ language, texts }) => {
  const panel = await renderPanel(language)

  texts.forEach((text) => expect(panel).toContain(text))
})

test('shows no tip when the loss in flight is small', async () => {
  const metres = { ...explanation.metres, position: -0.5, balance: -0.5 }

  expect(await renderPanel('en', { ...explanation, metres })).not.toContain(
    'of the flight you',
  )
})
