import { createElement } from 'react'
import { expect, test } from 'vitest'
import { DEGREE } from '@/shared/exactMath.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import { renderInLanguage } from '@/test/utils/renderInLanguage.ts'
import { ResultPanel } from './ResultPanel.tsx'

const STEADY = { mean: 0, size: 0 }
const UPRIGHT = { mean: 6 * DEGREE, size: 6 * DEGREE }
const TO_THE_LEFT = { mean: -0.6, size: 0.6 }

const explanation: JumpExplanation = {
  seed: 1,
  windStart: 0,
  result: {
    distance: 100,
    exactDistance: 100,
    landingStyle: 'telemark',
    landingFault: null,
    impactSpeed: 3,
    flightTime: 4,
  },
  takeOffClick: null,
  leanDelay: 0.6,
  position: { whole: UPRIGHT, start: UPRIGHT, middle: UPRIGHT, end: UPRIGHT },
  balance: {
    whole: { mean: -0.2, size: 0.35 },
    start: STEADY,
    middle: STEADY,
    end: TO_THE_LEFT,
  },
  flightWind: [],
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

function renderPanel(
  language: 'en' | 'pl',
  shown: JumpExplanation = explanation,
  showsClickMark = false,
) {
  const panel = createElement(ResultPanel, {
    explanation: shown,
    isRecord: false,
    showsClickMark,
    onAgain: () => {},
  })
  return renderInLanguage(language, panel)
}

test.each([
  {
    language: 'en',
    texts: [
      '>too upright<',
      '>too far to the left<',
      '−7.5 m',
      'At the end of the flight you leaned too far to the left.',
    ],
  },
  {
    language: 'pl',
    texts: [
      '>za prosto<',
      '>za bardzo w lewo<',
      '−7,5 m',
      'Pod koniec lotu przechył w lewo był za duży.',
    ],
  },
] as const)('explains the flight in $language', async ({ language, texts }) => {
  const panel = await renderPanel(language)

  texts.forEach((text) => expect(panel).toContain(text))
})

test.each([
  {
    language: 'en',
    text: '>very good, but reached too late<',
    balance: '>very good<',
  },
  {
    language: 'pl',
    text: '>bardzo dobra, ale za późno<',
    balance: '>bardzo dobra<',
  },
] as const)(
  'tells in $language that a good position came too late',
  async ({ language, text, balance }) => {
    const steadyFlight = {
      whole: STEADY,
      start: STEADY,
      middle: STEADY,
      end: STEADY,
    }
    const late = await renderPanel(language, {
      ...explanation,
      position: steadyFlight,
      balance: steadyFlight,
    })
    const inTime = await renderPanel(language, {
      ...explanation,
      position: steadyFlight,
      leanDelay: 0.3,
    })

    expect(late).toContain(text)
    expect(late).toContain(balance)
    expect(inTime).not.toContain(text)
  },
)

test('rounds the very good jump down to half a metre like the own one', async () => {
  const panel = await renderPanel('en', {
    ...explanation,
    bestPath: [
      { distance: 0, height: 3 },
      { distance: 139.4, height: 0 },
    ],
  })

  expect(panel).toContain('139.0 m')
  expect(panel).not.toContain('139.4 m')
})

test('lists the heights of both jumps for a screen reader', async () => {
  const panel = await renderPanel('en')

  expect(panel).toContain(
    '<th scope="row">40 m</th><td>1.8 m</td><td>1.9 m</td>',
  )
})

const SLIGHTLY_EARLY = { error: -0.033, x: -0.9, isCounted: true }
const SLIGHTLY_UPRIGHT = { mean: 4 * DEGREE, size: 4 * DEGREE }

test.each([
  { loss: -0.04, shown: '>on the edge<', hidden: 'too early' },
  { loss: -0.6, shown: '33 ms too early', hidden: '>on the edge<' },
])(
  'names a take-off error only when it cost metres ($loss m)',
  async ({ loss, shown, hidden }) => {
    const panel = await renderPanel('en', {
      ...explanation,
      takeOffClick: SLIGHTLY_EARLY,
      metres: { ...explanation.metres, takeOff: loss },
    })

    expect(panel).toContain(shown)
    expect(panel).not.toContain(hidden)
  },
)

test.each([
  { click: { x: 2, error: 0.1, isCounted: true }, shown: true },
  { click: null, shown: false },
])(
  'draws the click only when there was one: $shown',
  async ({ click, shown }) => {
    const panel = await renderPanel(
      'en',
      { ...explanation, takeOffClick: click },
      true,
    )

    expect(panel).toContain('>edge<')
    expect(panel.includes('>you<')).toBe(shown)
  },
)

test('names a take-off without a push even when it cost no metres', async () => {
  const panel = await renderPanel('en', {
    ...explanation,
    takeOffClick: { ...SLIGHTLY_EARLY, isCounted: false },
  })

  expect(panel).toContain('33 ms too early, 0.9 m before the edge, no push')
})

test.each([
  { loss: -0.04, size: SLIGHTLY_UPRIGHT, text: '>good<' },
  { loss: -0.6, size: SLIGHTLY_UPRIGHT, text: '>slightly too upright<' },
  { loss: 0, size: UPRIGHT, text: '>good<' },
  { loss: -0.6, size: UPRIGHT, text: '>too upright<' },
  { loss: 0, size: STEADY, text: '>very good<' },
])(
  'describes a flight position that cost $loss m as $text',
  async ({ loss, size, text }) => {
    const panel = await renderPanel('en', {
      ...explanation,
      position: { whole: size, start: size, middle: size, end: size },
      metres: { ...explanation.metres, position: loss },
    })

    expect(panel).toContain(text)
  },
)

test.each([
  { language: 'en', text: 'a telemark needs a steadier balance' },
  { language: 'pl', text: 'telemark wymaga lepszej równowagi' },
] as const)(
  'promises no clean telemark after a fall off balance ($language)',
  async ({ language, text }) => {
    const panel = await renderPanel(language, {
      ...explanation,
      result: {
        ...explanation.result,
        landingStyle: 'fall',
        landingFault: 'unsteady-telemark',
      },
    })

    expect(panel).toContain(text)
    expect(panel).not.toMatch(/clean telemark|czysty telemark/)
  },
)

const TWO_FEET_ADVICE = 'Two feet are safer here'

test.each([
  {
    landingStyle: 'sliding-ski',
    landingFault: 'unsteady-telemark',
    texts: ['one ski slid away', 'needs a steadier balance'],
    hasAdvice: false,
  },
  {
    landingStyle: 'touch',
    landingFault: 'hard-telemark',
    texts: ['Hand on the snow', 'too hard for a clean telemark'],
    hasAdvice: true,
  },
  {
    landingStyle: 'touch',
    landingFault: 'late-landing',
    texts: ['Hand on the snow', 'You clicked too late'],
    hasAdvice: false,
  },
  {
    landingStyle: 'fall',
    landingFault: 'unsteady-telemark',
    texts: ['Fall', 'needs a steadier balance'],
    hasAdvice: true,
  },
] as const)(
  'explains $landingStyle after $landingFault',
  async ({ landingStyle, landingFault, texts, hasAdvice }) => {
    const panel = await renderPanel('en', {
      ...explanation,
      result: { ...explanation.result, landingStyle, landingFault },
    })

    texts.forEach((text) => expect(panel).toContain(text))
    expect(panel.includes(TWO_FEET_ADVICE)).toBe(hasAdvice)
  },
)
