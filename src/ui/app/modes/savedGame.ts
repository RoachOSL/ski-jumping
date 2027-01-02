import {
  DEFAULT_CHOICES,
  FEWEST_RIVALS,
  fieldsOf,
  MOST_JUMPERS,
  readChoices,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import { readOwnJumper, type OwnJumper } from '@/competition/ownJumper.ts'
import type { Jumper } from '@/content/competition.ts'

const STORAGE_KEY = 'saved-game'
const SAVE_VERSION = 2
const PREVIOUS_SAVE_VERSION = 1

const JUMPER_FIELDS: readonly (keyof Jumper)[] = [
  'firstName',
  'lastName',
  'country',
]

const OWN_JUMPER_FIELDS: readonly string[] = ['number', ...JUMPER_FIELDS]

type SavedFields = Partial<Record<keyof CompetitionChoices, unknown>>

export type SavedGame = {
  ownJumper: OwnJumper | null
  choices: CompetitionChoices
}

export function loadGame(): SavedGame {
  const save = readSave()
  if (save === null) {
    return { ownJumper: null, choices: DEFAULT_CHOICES }
  }
  const { version, ownJumper, jumpers, competition } = fieldsOf(save)
  const isKnownVersion =
    version === SAVE_VERSION || version === PREVIOUS_SAVE_VERSION
  if (!isKnownVersion) {
    console.warn(`The saved game has an unknown version: ${String(version)}`)
    return { ownJumper: null, choices: DEFAULT_CHOICES }
  }
  const { rivalCount, roundCount } = fieldsOf(competition)
  const fields = {
    jumpers,
    rivalCount: rivalCount === 0 ? FEWEST_RIVALS : rivalCount,
    roundCount,
  }
  const choices = readChoices(fields)
  warnAboutReplacedFields(fields, choices)
  if (version === PREVIOUS_SAVE_VERSION) {
    return { ownJumper: null, choices }
  }
  return { ownJumper: readSavedOwnJumper(ownJumper), choices }
}

function readSavedOwnJumper(value: unknown): OwnJumper | null {
  if (value === null) {
    return null
  }
  if (typeof value !== 'object') {
    warnWrongField('ownJumper')
    return null
  }
  const ownJumper = readOwnJumper(value)
  warnAboutJumper(value, ownJumper, OWN_JUMPER_FIELDS)
  return ownJumper
}

function warnAboutReplacedFields(
  fields: SavedFields,
  { jumpers, rivalCount, roundCount }: CompetitionChoices,
) {
  if (fields.rivalCount !== rivalCount) {
    warnWrongField('rivalCount')
  }
  if (fields.roundCount !== roundCount) {
    warnWrongField('roundCount')
  }
  warnAboutJumpers(fields.jumpers, jumpers)
}

function warnAboutJumpers(value: unknown, jumpers: Jumper[]) {
  if (!Array.isArray(value) || value.length === 0) {
    warnWrongField('jumpers')
    return
  }
  const savedJumpers: unknown[] = value
  if (savedJumpers.length > MOST_JUMPERS) {
    warnWrongField('jumpers')
  }
  savedJumpers.slice(0, MOST_JUMPERS).forEach((entry, index) => {
    const jumper = jumpers[index]
    if (!jumper) {
      return
    }
    warnAboutJumper(entry, jumper, JUMPER_FIELDS)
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
  const { jumpers, ...competition } = choices
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: SAVE_VERSION,
        ownJumper,
        jumpers,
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
