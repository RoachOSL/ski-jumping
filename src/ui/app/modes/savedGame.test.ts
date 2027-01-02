import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  DEFAULT_CHOICES,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import {
  aJumper,
  aNumberedJumper,
  anotherJumper,
  someChoices,
} from '@/test/mothers/jumperMother.ts'
import { loadGame, saveGame } from './savedGame.ts'

const JUMPER = aJumper()
const OTHER_JUMPER = anotherJumper()
const EWA = aJumper({ firstName: 'Ewa' })
const OWN_JUMPER = aNumberedJumper()
const GUEST = aNumberedJumper({ ...OTHER_JUMPER, number: 1 })
const OTHER_GUEST = aNumberedJumper({ ...EWA, number: 2 })
const CHOICES = someChoices({ guests: [GUEST] })
const GAME = { ownJumper: OWN_JUMPER, choices: CHOICES }
const VERSION_1_GAME = {
  ownJumper: null,
  choices: someChoices({ guests: [{ ...GUEST, number: 2 }] }),
}

const VERSION_1_SAVE = {
  version: 1,
  jumpers: [JUMPER, OTHER_JUMPER],
  competition: { rivalCount: 1, roundCount: 3 },
}

const VERSION_2_SAVE = {
  version: 2,
  ownJumper: OWN_JUMPER,
  jumpers: [JUMPER, OTHER_JUMPER],
  competition: { rivalCount: 1, roundCount: 3 },
}

const VERSION_3_SAVE = {
  version: 3,
  ownJumper: OWN_JUMPER,
  guests: [GUEST],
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

test.each([
  { version: 1, save: VERSION_1_SAVE, game: VERSION_1_GAME },
  { version: 2, save: VERSION_2_SAVE, game: GAME },
  { version: 3, save: VERSION_3_SAVE, game: GAME },
])('a save of version $version is read without a warning', ({ save, game }) => {
  const warn = silenceWarnings()
  store(save)

  expect(loadGame()).toEqual(game)
  expect(warn).not.toHaveBeenCalled()
})

test.each([
  {
    what: 'in the first place',
    number: 7,
    jumpers: [JUMPER, OTHER_JUMPER],
    guest: GUEST,
  },
  {
    what: 'in a later place',
    number: 7,
    jumpers: [OTHER_JUMPER, JUMPER],
    guest: GUEST,
  },
])(
  'an old list with the own jumper $what gives the other one as a guest',
  ({ number, jumpers, guest }) => {
    store({
      ...VERSION_2_SAVE,
      ownJumper: { ...OWN_JUMPER, number },
      jumpers,
    })

    expect(loadGame().choices.guests).toEqual([guest])
  },
)

test('an old list without the own jumper keeps everybody who fits as a guest', () => {
  const jumpers = ['Ewa', 'Ola', 'Iga', 'Zoe'].map((firstName) =>
    aJumper({ firstName }),
  )
  store({ ...VERSION_2_SAVE, jumpers })

  const names = loadGame().choices.guests.map(({ firstName }) => firstName)

  expect(names).toEqual(['Ewa', 'Ola', 'Iga'])
})

test('a wrong number in the own jumper gives 1 and a warning naming number', () => {
  const warn = silenceWarnings()
  store({ ...VERSION_2_SAVE, ownJumper: { ...OWN_JUMPER, number: 100 } })

  expect(loadGame()).toEqual({
    ownJumper: { ...OWN_JUMPER, number: 1 },
    choices: someChoices({ guests: [{ ...GUEST, number: 2 }] }),
  })
  expect(warn.mock.calls).toEqual([[expect.stringContaining('number')]])
})

test('an own jumper that is no object gives null and a warning naming ownJumper', () => {
  const warn = silenceWarnings()
  store({ ...VERSION_2_SAVE, ownJumper: 7 })

  expect(loadGame()).toEqual(VERSION_1_GAME)
  expect(warn.mock.calls).toEqual([[expect.stringContaining('ownJumper')]])
})

test('a missing own jumper of version 2 gives null and a warning naming ownJumper', () => {
  const warn = silenceWarnings()
  const { version, jumpers, competition } = VERSION_2_SAVE
  store({ version, jumpers, competition })

  expect(loadGame()).toEqual(VERSION_1_GAME)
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
  store({
    ...VERSION_1_SAVE,
    jumpers: [JUMPER],
    competition: { rivalCount: 500, roundCount: 3 },
  })

  expect(loadGame()).toEqual({
    ownJumper: null,
    choices: someChoices({ rivalCount: DEFAULT_CHOICES.rivalCount }),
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

  expect(loadGame()).toEqual(VERSION_1_GAME)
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

test('two guests are saved and loaded', () => {
  const choices: CompetitionChoices = {
    ...CHOICES,
    guests: [GUEST, OTHER_GUEST],
  }

  saveGame({ ownJumper: OWN_JUMPER, choices })

  expect(loadGame()).toEqual({ ownJumper: OWN_JUMPER, choices })
})

test('a wrong country of an old jumper is named in a warning', () => {
  const warn = silenceWarnings()
  store({
    ...VERSION_1_SAVE,
    jumpers: [JUMPER, { ...OTHER_JUMPER, country: 'XYZ' }],
  })

  expect(loadGame()).toEqual(VERSION_1_GAME)
  expect(warn.mock.calls).toEqual([[expect.stringContaining('country')]])
})

test('a wrong number of a guest is named in a warning', () => {
  const warn = silenceWarnings()
  store({ ...VERSION_3_SAVE, guests: [{ ...GUEST, number: 100 }] })

  expect(loadGame()).toEqual(GAME)
  expect(warn.mock.calls).toEqual([[expect.stringContaining('number')]])
})

test.each([
  { what: 'an empty list of jumpers', jumpers: [] },
  { what: 'a list of jumpers that is no list', jumpers: 7 },
])('$what is named in a warning', ({ jumpers }) => {
  const warn = silenceWarnings()
  store({ ...VERSION_1_SAVE, jumpers })

  expect(loadGame()).toEqual({ ownJumper: null, choices: someChoices() })
  expect(warn.mock.calls).toEqual([[expect.stringContaining('jumpers')]])
})

test('a list of guests that is no list is named in a warning', () => {
  const warn = silenceWarnings()
  store({ ...VERSION_3_SAVE, guests: 7 })

  expect(loadGame().choices).toEqual(someChoices())
  expect(warn.mock.calls).toEqual([[expect.stringContaining('guests')]])
})

test('a fifth saved jumper is left out with a warning', () => {
  const warn = silenceWarnings()
  const fourJumpers = [JUMPER, OTHER_JUMPER, EWA, OTHER_JUMPER]
  store({ ...VERSION_1_SAVE, jumpers: [...fourJumpers, JUMPER] })

  expect(loadGame().choices.guests.map(({ number }) => number)).toEqual([
    2, 3, 4,
  ])
  expect(warn.mock.calls).toEqual([[expect.stringContaining('jumpers')]])
})

test('a fourth saved guest is left out with a warning', () => {
  const warn = silenceWarnings()
  const guests = [GUEST, OTHER_GUEST, GUEST, OTHER_GUEST]
  store({ ...VERSION_3_SAVE, guests })

  expect(loadGame().choices.guests).toEqual(guests.slice(0, 3))
  expect(warn.mock.calls).toEqual([[expect.stringContaining('guests')]])
})
