import {
  readChoices,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'

const STORAGE_KEY = 'saved-game'

export function loadChoices(): CompetitionChoices {
  const save = readSave()
  const jumpers = fieldsOf(save).jumpers
  const jumper: unknown = Array.isArray(jumpers) ? jumpers[0] : null
  return readChoices({
    ...fieldsOf(jumper),
    ...fieldsOf(fieldsOf(save).competition),
  })
}

export function saveChoices({ jumper, ...competition }: CompetitionChoices) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ jumpers: [jumper], competition }),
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
