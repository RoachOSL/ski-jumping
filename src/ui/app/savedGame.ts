import {
  DEFAULT_CHOICES,
  MOST_JUMPERS,
  readChoices,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import type { Jumper } from '@/content/competition.ts'

const STORAGE_KEY = 'saved-game'
const SAVE_VERSION = 1

const JUMPER_FIELDS: readonly (keyof Jumper)[] = [
  'firstName',
  'lastName',
  'country',
]

type SavedFields = Partial<Record<keyof CompetitionChoices, unknown>>

export function loadChoices(): CompetitionChoices {
  const save = readSave()
  if (save === null) {
    return DEFAULT_CHOICES
  }
  const { version, jumpers, competition } = fieldsOf(save)
  if (version !== SAVE_VERSION) {
    console.warn(`The saved game has an unknown version: ${String(version)}`)
    return DEFAULT_CHOICES
  }
  const { rivalCount, roundCount } = fieldsOf(competition)
  const fields = { jumpers, rivalCount, roundCount }
  const choices = readChoices(fields)
  warnAboutReplacedFields(fields, choices)
  return choices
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
  savedJumpers.slice(0, MOST_JUMPERS).forEach((entry, index) => {
    const savedJumper = fieldsOf(entry)
    const jumper = jumpers[index]
    if (!jumper) {
      return
    }
    JUMPER_FIELDS.forEach((field) => {
      if (savedJumper[field] !== jumper[field]) {
        warnWrongField(field)
      }
    })
  })
}

function warnWrongField(name: string) {
  console.warn(`The saved game has a wrong field: ${name}`)
}

export function saveChoices({ jumpers, ...competition }: CompetitionChoices) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: SAVE_VERSION,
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

function fieldsOf(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? { ...value } : {}
}
