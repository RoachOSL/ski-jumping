import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  DEFAULT_CHOICES,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import { loadChoices, saveChoices } from './savedGame.ts'

const CHOICES: CompetitionChoices = {
  jumper: { firstName: 'Anna', lastName: 'Nowak', country: 'NOR' },
  rivalCount: 1,
  roundCount: 3,
}

let stored: Map<string, string>

beforeEach(() => {
  stored = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  })
})

afterEach(() => vi.unstubAllGlobals())

test('the saved choices come back', () => {
  saveChoices(CHOICES)

  expect(loadChoices()).toEqual(CHOICES)
})

test('the first start has the default choices', () => {
  expect(loadChoices()).toEqual(DEFAULT_CHOICES)
})

test.each(['{', 'null', '7', '{"jumpers":7}', '{"jumpers":[null]}'])(
  'a damaged save %s gives the default choices',
  (damaged) => {
    saveChoices(CHOICES)
    stored.forEach((_, key) => stored.set(key, damaged))

    expect(loadChoices()).toEqual(DEFAULT_CHOICES)
  },
)

test('a browser without storage gives the default choices', () => {
  vi.stubGlobal('localStorage', {
    getItem: () => {
      throw new Error('blocked')
    },
  })

  expect(loadChoices()).toEqual(DEFAULT_CHOICES)
})
