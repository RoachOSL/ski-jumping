import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  DEFAULT_CHOICES,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import { DEFAULT_JUMPER } from '@/content/competition.ts'
import {
  aJumper,
  anOwnJumper,
  anotherJumper,
  someChoices,
} from '@/test/mothers/jumperMother.ts'
import { loadGame, saveGame } from './savedGame.ts'

const JUMPER = aJumper()
const OTHER_JUMPER = anotherJumper()
const OWN_JUMPER = anOwnJumper()
const CHOICES = someChoices()
const GAME = { ownJumper: OWN_JUMPER, choices: CHOICES }

const VERSION_1_SAVE = {
  version: 1,
  jumpers: [JUMPER],
  competition: { rivalCount: 1, roundCount: 3 },
}

const VERSION_2_SAVE = {
  version: 2,
  ownJumper: OWN_JUMPER,
  jumpers: [JUMPER],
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

test('a saved game comes back with its own jumper', () => {
  saveGame(GAME)

  expect(loadGame()).toEqual(GAME)
})

test('a saved game without a chosen jumper comes back with null', () => {
  saveGame({ ownJumper: null, choices: CHOICES })

  expect(loadGame()).toEqual({ ownJumper: null, choices: CHOICES })
})

test('a save of version 1 gives its choices and no own jumper', () => {
  const warn = silenceWarnings()
  store(VERSION_1_SAVE)

  expect(loadGame()).toEqual({ ownJumper: null, choices: CHOICES })
  expect(warn).not.toHaveBeenCalled()
})

test('a save of version 2 can be read', () => {
  const warn = silenceWarnings()
  store(VERSION_2_SAVE)

  expect(loadGame()).toEqual(GAME)
  expect(warn).not.toHaveBeenCalled()
})

test('a wrong number in the own jumper gives 1 and a warning naming number', () => {
  const warn = silenceWarnings()
  store({ ...VERSION_2_SAVE, ownJumper: { ...OWN_JUMPER, number: 100 } })

  expect(loadGame()).toEqual({
    ownJumper: { ...OWN_JUMPER, number: 1 },
    choices: CHOICES,
  })
  expect(warn.mock.calls).toEqual([[expect.stringContaining('number')]])
})

test('an own jumper that is no object gives null and a warning naming ownJumper', () => {
  const warn = silenceWarnings()
  store({ ...VERSION_2_SAVE, ownJumper: 7 })

  expect(loadGame()).toEqual({ ownJumper: null, choices: CHOICES })
  expect(warn.mock.calls).toEqual([[expect.stringContaining('ownJumper')]])
})

test('a missing own jumper of version 2 gives null and a warning naming ownJumper', () => {
  const warn = silenceWarnings()
  const { version, jumpers, competition } = VERSION_2_SAVE
  store({ version, jumpers, competition })

  expect(loadGame()).toEqual({ ownJumper: null, choices: CHOICES })
  expect(warn.mock.calls).toEqual([[expect.stringContaining('ownJumper')]])
})

test('a save of an unknown version gives the default choices and a warning', () => {
  const warn = silenceWarnings()
  store({ ...VERSION_2_SAVE, version: 99 })

  expect(loadGame()).toEqual({ ownJumper: null, choices: DEFAULT_CHOICES })
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('99'))
})

test('a wrong field gets its default and is named in a warning', () => {
  const warn = silenceWarnings()
  store({ ...VERSION_1_SAVE, competition: { rivalCount: 500, roundCount: 3 } })

  expect(loadGame()).toEqual({
    ownJumper: null,
    choices: { ...CHOICES, rivalCount: DEFAULT_CHOICES.rivalCount },
  })
  expect(warn.mock.calls).toEqual([[expect.stringContaining('rivalCount')]])
})

test('an old save without rivals gets one rival and no warning', () => {
  const warn = silenceWarnings()
  store({ ...VERSION_2_SAVE, competition: { rivalCount: 0, roundCount: 3 } })

  expect(loadGame().choices.rivalCount).toBe(1)
  expect(warn).not.toHaveBeenCalled()
})

test('a field saved in the wrong section does not replace the right one', () => {
  store({
    ...VERSION_1_SAVE,
    competition: { ...VERSION_1_SAVE.competition, country: 'GER' },
  })

  expect(loadGame()).toEqual({ ownJumper: null, choices: CHOICES })
})

test('the first start has the default choices', () => {
  const warn = silenceWarnings()

  expect(loadGame()).toEqual({ ownJumper: null, choices: DEFAULT_CHOICES })
  expect(warn).not.toHaveBeenCalled()
})

test.each(['{', 'null', '7', '{"jumpers":7}', '{"jumpers":[null]}'])(
  'a damaged save %s gives the default choices',
  (damaged) => {
    silenceWarnings()
    saveGame(GAME)
    stored.forEach((_, key) => stored.set(key, damaged))

    expect(loadGame()).toEqual({ ownJumper: null, choices: DEFAULT_CHOICES })
  },
)

test('a browser without storage gives the default choices', () => {
  vi.stubGlobal('localStorage', {
    getItem: () => {
      throw new Error('blocked')
    },
  })

  expect(loadGame()).toEqual({ ownJumper: null, choices: DEFAULT_CHOICES })
})

test('two jumpers are saved and loaded', () => {
  const choices: CompetitionChoices = {
    ...CHOICES,
    jumpers: [JUMPER, OTHER_JUMPER],
  }

  saveGame({ ownJumper: OWN_JUMPER, choices })

  expect(loadGame()).toEqual({ ownJumper: OWN_JUMPER, choices })
})

test('a wrong country of a jumper is named in a warning', () => {
  const warn = silenceWarnings()
  store({
    ...VERSION_1_SAVE,
    jumpers: [JUMPER, { ...OTHER_JUMPER, country: 'XYZ' }],
  })

  expect(loadGame()).toEqual({
    ownJumper: null,
    choices: { ...CHOICES, jumpers: [JUMPER, OTHER_JUMPER] },
  })
  expect(warn.mock.calls).toEqual([[expect.stringContaining('country')]])
})

test.each([
  { what: 'an empty list of jumpers', jumpers: [] },
  { what: 'a list of jumpers that is no list', jumpers: 7 },
])('$what is named in a warning', ({ jumpers }) => {
  const warn = silenceWarnings()
  store({ ...VERSION_1_SAVE, jumpers })

  expect(loadGame()).toEqual({
    ownJumper: null,
    choices: { ...CHOICES, jumpers: [DEFAULT_JUMPER] },
  })
  expect(warn.mock.calls).toEqual([[expect.stringContaining('jumpers')]])
})

test('a fifth saved jumper is left out with a warning', () => {
  const warn = silenceWarnings()
  const fourJumpers = [JUMPER, OTHER_JUMPER, JUMPER, OTHER_JUMPER]
  store({ ...VERSION_1_SAVE, jumpers: [...fourJumpers, JUMPER] })

  expect(loadGame()).toEqual({
    ownJumper: null,
    choices: { ...CHOICES, jumpers: fourJumpers },
  })
  expect(warn.mock.calls).toEqual([[expect.stringContaining('jumpers')]])
})
