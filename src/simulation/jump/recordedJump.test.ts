import { expect, test } from 'vitest'
import { LARGE_HILL } from '../../content/hill.ts'
import { TUNING } from '../../content/tuning.ts'
import { CALM } from '../../content/wind.ts'
import { GUSTY_WIND } from '../../test/winds.ts'
import { explainJump } from './explainJump.ts'
import { createHill } from './hill.ts'
import { NO_COMMAND, STEP, type JumpSetup } from './jump.ts'
import { createRecordedJump } from './recordedJump.ts'
import { replayJump } from './testPlayers.ts'

const setup: JumpSetup = {
  hill: createHill(LARGE_HILL),
  tuning: TUNING,
  wind: GUSTY_WIND,
  seed: 5,
}

function jumpAfterWaiting(seconds: number) {
  const jump = createRecordedJump(setup)
  for (let waited = 0; waited < seconds; waited += STEP) {
    jump.advance({ ...NO_COMMAND, side: waited / 10 })
  }
  jump.advance({ press: true, pull: 0, side: 2 })
  while (!jump.state.result) {
    jump.advance({ press: false, pull: 0, side: 2.1 })
  }
  return jump
}

test('explains a jump after a long wait on the bar', () => {
  const jump = jumpAfterWaiting(70)

  expect(replayJump(jump.setup, jump.commands).state).toEqual(jump.state)
  expect(explainJump(jump.setup, jump.commands, CALM).result).toEqual(
    jump.state.result,
  )
})

test('the explained jump knows how long the wind blew before the start', () => {
  const { setup, commands } = jumpAfterWaiting(10)

  expect(explainJump(setup, commands, CALM).windStart).toBeCloseTo(10, 1)
})

test('the wind seen on the bar keeps blowing after the start', () => {
  const { state, advance } = createRecordedJump(setup)
  const initial = { headwind: state.headwind, crosswind: state.crosswind }
  for (let waited = 0; waited < 5; waited += STEP) {
    advance(NO_COMMAND)
  }
  const windOnTheBar = { headwind: state.headwind, crosswind: state.crosswind }
  expect(Math.abs(windOnTheBar.headwind - initial.headwind)).toBeGreaterThan(
    0.1,
  )
  expect(Math.abs(windOnTheBar.crosswind - initial.crosswind)).toBeGreaterThan(
    0.1,
  )
  advance({ ...NO_COMMAND, press: true })
  advance(NO_COMMAND)

  expect(state.phase).toBe('inrun')
  expect(Math.abs(state.headwind - windOnTheBar.headwind)).toBeLessThan(0.05)
  expect(Math.abs(state.crosswind - windOnTheBar.crosswind)).toBeLessThan(0.05)
})

test('records nothing after the landing', () => {
  const { commands, advance } = jumpAfterWaiting(0)
  const recorded = commands.length
  advance(NO_COMMAND)

  expect(commands).toHaveLength(recorded)
})
