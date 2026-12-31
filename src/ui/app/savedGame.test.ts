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

const VERSION_1_SAVE = {
  version: 1,
  jumpers: [{ firstName: 'Anna', lastName: 'Nowak', country: 'NOR' }],
  competition: { rivalCount: 1, roundCount: 3 },
}

let stored: Map<string, string>

beforeEach(() => {
  stored = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function silenceWarnings() {
  return vi.spyOn(console, 'warn').mockImplementation(() => undefined)
}

function store(save: unknown) {
  localStorage.setItem('saved-game', JSON.stringify(save))
}

test('the saved choices come back', () => {
  saveChoices(CHOICES)

  expect(loadChoices()).toEqual(CHOICES)
})

test('a save of version 1 can be read', () => {
  store(VERSION_1_SAVE)

  expect(loadChoices()).toEqual(CHOICES)
})

test('a save of an unknown version gives the default choices and a warning', () => {
  const warn = silenceWarnings()
  store({ ...VERSION_1_SAVE, version: 99 })

  expect(loadChoices()).toEqual(DEFAULT_CHOICES)
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('99'))
})

test('a wrong field gets its default and is named in a warning', () => {
  const warn = silenceWarnings()
  store({ ...VERSION_1_SAVE, competition: { rivalCount: 500, roundCount: 3 } })

  expect(loadChoices()).toEqual({
    ...CHOICES,
    rivalCount: DEFAULT_CHOICES.rivalCount,
  })
  expect(warn.mock.calls).toEqual([[expect.stringContaining('rivalCount')]])
})

test('a field saved in the wrong section does not replace the right one', () => {
  store({
    ...VERSION_1_SAVE,
    competition: { ...VERSION_1_SAVE.competition, country: 'GER' },
  })

  expect(loadChoices()).toEqual(CHOICES)
})

test('the first start has the default choices', () => {
  expect(loadChoices()).toEqual(DEFAULT_CHOICES)
})

test.each(['{', 'null', '7', '{"jumpers":7}', '{"jumpers":[null]}'])(
  'a damaged save %s gives the default choices',
  (damaged) => {
    silenceWarnings()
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
