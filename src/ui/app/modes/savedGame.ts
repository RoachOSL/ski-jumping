import {
  DEFAULT_CHOICES,
  FEWEST_RIVALS,
  readChoices,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import { fieldsOf, readNumberedJumper } from '@/competition/numberedJumper.ts'
import type { Jumper, NumberedJumper } from '@/content/competition.ts'
import { guestsFrom, readOldJumpers } from './convertOldSave.ts'

const STORAGE_KEY = 'saved-game'
const SAVE_VERSION = 3
const VERSION_WITHOUT_OWN_JUMPER = 1
const KNOWN_VERSIONS: readonly unknown[] = [
  VERSION_WITHOUT_OWN_JUMPER,
  2,
  SAVE_VERSION,
]

const JUMPER_FIELDS: readonly (keyof Jumper)[] = [
  'firstName',
  'lastName',
  'country',
]

const NUMBERED_JUMPER_FIELDS: readonly string[] = ['number', ...JUMPER_FIELDS]

type SavedFields = Partial<Record<keyof CompetitionChoices, unknown>>

export type SavedGame = {
  ownJumper: NumberedJumper | null
  choices: CompetitionChoices
}

export function loadGame(): SavedGame {
  const save = readSave()
  if (save === null) {
    return { ownJumper: null, choices: DEFAULT_CHOICES }
  }
  const { version, ownJumper, guests, jumpers, competition } = fieldsOf(save)
  if (!KNOWN_VERSIONS.includes(version)) {
    console.warn(`The saved game has an unknown version: ${String(version)}`)
    return { ownJumper: null, choices: DEFAULT_CHOICES }
  }
  const savedOwnJumper =
    version === VERSION_WITHOUT_OWN_JUMPER
      ? null
      : readSavedOwnJumper(ownJumper)
  const { rivalCount, roundCount } = fieldsOf(competition)
  const fields = {
    guests:
      version === SAVE_VERSION
        ? guests
        : readOldGuests(jumpers, savedOwnJumper),
    rivalCount: rivalCount === 0 ? FEWEST_RIVALS : rivalCount,
    roundCount,
  }
  const choices = readChoices(fields)
  warnAboutReplacedFields(fields, choices)
  return { ownJumper: savedOwnJumper, choices }
}

function readOldGuests(
  value: unknown,
  ownJumper: NumberedJumper | null,
): NumberedJumper[] {
  const jumpers = readOldJumpers(value)
  if (Array.isArray(value) && value.length === 0) {
    warnWrongField('jumpers')
  }
  warnAboutList('jumpers', value, jumpers, JUMPER_FIELDS)
  return guestsFrom(jumpers, ownJumper)
}

function readSavedOwnJumper(value: unknown): NumberedJumper | null {
  if (value === null) {
    return null
  }
  if (typeof value !== 'object') {
    warnWrongField('ownJumper')
    return null
  }
  const ownJumper = readNumberedJumper(value)
  warnAboutJumper(value, ownJumper, NUMBERED_JUMPER_FIELDS)
  return ownJumper
}

function warnAboutReplacedFields(
  fields: SavedFields,
  { guests, rivalCount, roundCount }: CompetitionChoices,
) {
  if (fields.rivalCount !== rivalCount) {
    warnWrongField('rivalCount')
  }
  if (fields.roundCount !== roundCount) {
    warnWrongField('roundCount')
  }
  warnAboutList('guests', fields.guests, guests, NUMBERED_JUMPER_FIELDS)
}

function warnAboutList(
  name: string,
  value: unknown,
  jumpers: readonly Jumper[],
  fields: readonly string[],
) {
  if (!Array.isArray(value)) {
    warnWrongField(name)
    return
  }
  const savedJumpers: unknown[] = value
  if (savedJumpers.length > jumpers.length) {
    warnWrongField(name)
  }
  jumpers.forEach((jumper, index) => {
    warnAboutJumper(savedJumpers[index], jumper, fields)
  })
}

function warnAboutJumper(
  value: unknown,
  expected: object,
  fields: readonly string[],
) {
  const savedJumper = fieldsOf(value)
  const expectedFields = fieldsOf(expected)
  fields.forEach((field) => {
    if (savedJumper[field] !== expectedFields[field]) {
      warnWrongField(field)
    }
  })
}

function warnWrongField(name: string) {
  console.warn(`The saved game has a wrong field: ${name}`)
}

export function saveGame({ ownJumper, choices }: SavedGame) {
  const { guests, ...competition } = choices
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: SAVE_VERSION,
        ownJumper,
        guests,
        competition,
      }),
    )
  } catch (error) {
    console.warn('The game was not saved', error)
  }
}

function readSave(): unknown {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
  } catch {
    return null
  }
}
