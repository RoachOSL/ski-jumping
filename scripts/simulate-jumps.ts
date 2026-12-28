import { LARGE_HILL } from '../src/content/hill.ts'
import { TUNING } from '../src/content/tuning.ts'
import { CALM, WIND_SETTINGS } from '../src/content/wind.ts'
import {
  findLengthProblems,
  JUMPS_PER_PLAYER,
  measureLengths,
  playManyJumps,
} from '../src/simulation/balance.ts'
import { createHill } from '../src/simulation/hill.ts'
import { KILOMETRES_PER_HOUR } from '../src/simulation/exactMath.ts'
import {
  createJump,
  LONGEST_JUMP_TIME,
  STEP,
  type JumpState,
} from '../src/simulation/jump.ts'
import { createRandom } from '../src/simulation/random.ts'
import { TEST_PLAYERS } from '../src/simulation/testPlayers.ts'

const RANDOM_JUMPS = 1000
const LONGEST_JUMP = 175

const hill = createHill(LARGE_HILL)
const problems: string[] = []

function checkState(state: JumpState, label: string): boolean {
  const invalidField = Object.entries(state).find(
    ([, value]) => typeof value === 'number' && !Number.isFinite(value),
  )
  if (invalidField) {
    problems.push(`${label}: ${invalidField[0]} is ${invalidField[1]}`)
    return false
  }
  if (state.phase === 'flight' && state.height < 0) {
    problems.push(`${label}: below the ground at x ${state.x}`)
    return false
  }
  return true
}

function checkEnd(state: JumpState, label: string) {
  if (!state.result) {
    problems.push(`${label}: never landed, phase ${state.phase}`)
  } else if (
    state.result.distance <= 0 ||
    state.result.distance > LONGEST_JUMP
  ) {
    problems.push(`${label}: length ${state.result.distance}`)
  }
}

function countLandings(jumps: JumpState[]): string {
  const counts: Record<string, number> = {}
  for (const { result } of jumps) {
    if (result) {
      counts[result.landingStyle] = (counts[result.landingStyle] ?? 0) + 1
    }
  }
  return Object.entries(counts)
    .map(([style, count]) => `${style} ${count}`)
    .join(', ')
}

const rows = []
for (const wind of WIND_SETTINGS) {
  for (const skill of Object.values(TEST_PLAYERS)) {
    const jumps = playManyJumps({ hill, tuning: TUNING, wind }, skill)
    jumps.forEach((state, index) => {
      const label = `${skill.id}, ${wind.id}, seed ${index + 1}`
      checkState(state, label)
      checkEnd(state, label)
    })
    const lengths = measureLengths(jumps)
    if (wind === CALM) {
      problems.push(...findLengthProblems(skill.id, lengths))
    }
    const edgeSpeeds = jumps.reduce((sum, { edgeSpeed }) => sum + edgeSpeed, 0)
    const impacts = jumps.map(({ result }) => result?.impactSpeed ?? 0)
    rows.push({
      wind: wind.id,
      player: skill.id,
      ...lengths,
      'edge km/h': Number(
        ((edgeSpeeds / jumps.length) * KILOMETRES_PER_HOUR).toFixed(1),
      ),
      impact: Number(Math.max(...impacts).toFixed(1)),
      landings: countLandings(jumps),
    })
  }
}
console.table(rows)

for (let seed = 1; seed <= RANDOM_JUMPS; seed++) {
  const random = createRandom(seed)
  const wind = WIND_SETTINGS[seed % WIND_SETTINGS.length]
  if (!wind) {
    continue
  }
  const jump = createJump({ hill, tuning: TUNING, wind, seed })
  const label = `random commands, seed ${seed}`
  const command = { press: false, pull: 0, side: 0 }
  for (let time = 0; time < LONGEST_JUMP_TIME; time += STEP) {
    if (random() < 0.02) {
      command.press = !command.press
    }
    command.pull += (random() - 0.5) * 0.4
    command.side += (random() - 0.5) * 0.4
    jump.advance(command)
    if (!checkState(jump.state, label) || jump.state.phase === 'finished') {
      break
    }
  }
  checkEnd(jump.state, label)
}

const jumpCount =
  WIND_SETTINGS.length * Object.keys(TEST_PLAYERS).length * JUMPS_PER_PLAYER +
  RANDOM_JUMPS
if (problems.length > 0) {
  console.error(problems.slice(0, 20).join('\n'))
  console.error(`${problems.length} problems in ${jumpCount} jumps`)
  process.exitCode = 1
} else {
  console.log(`${jumpCount} jumps without errors`)
}
