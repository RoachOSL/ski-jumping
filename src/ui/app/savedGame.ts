import {
  DEFAULT_CHOICES,
  readChoices,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'

const STORAGE_KEY = 'saved-game'
const SAVE_VERSION = 1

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
  const jumper = fieldsOf(Array.isArray(jumpers) ? jumpers[0] : null)
  const { rivalCount, roundCount } = fieldsOf(competition)
  const fields = { ...jumper, rivalCount, roundCount }
  const choices = readChoices(fields)
  warnAboutReplacedFields(fields, choices)
  return choices
}

function warnAboutReplacedFields(
  fields: Record<string, unknown>,
  { jumper, ...competition }: CompetitionChoices,
) {
  Object.entries({ ...jumper, ...competition })
    .filter(([name, value]) => fields[name] !== value)
    .forEach(([name]) => {
      console.warn(`The saved game has a wrong field: ${name}`)
    })
}

export function saveChoices({ jumper, ...competition }: CompetitionChoices) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: SAVE_VERSION,
        jumpers: [jumper],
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
