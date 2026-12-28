import { expect, test } from 'vitest'
import { LARGE_HILL } from '../content/hill.ts'
import { TUNING } from '../content/tuning.ts'
import { CALM, type WindSetting } from '../content/wind.ts'
import { explainJump } from './explainJump.ts'
import { createHill } from './hill.ts'
import { STEP, type Command, type JumpSetup } from './jump.ts'
import { createRecordedJump } from './recordedJump.ts'

const GUSTS: WindSetting = { id: 'gusts', headwind: 0.5, gustStrength: 1.5 }
const IDLE: Command = { press: false, pull: 0, side: 0 }
const setup: JumpSetup = {
  hill: createHill(LARGE_HILL),
  tuning: TUNING,
  wind: GUSTS,
  seed: 5,
}

function jumpAfterWaiting(seconds: number) {
  const jump = createRecordedJump(setup)
  for (let waited = 0; waited < seconds; waited += STEP) {
    jump.advance({ ...IDLE, side: waited / 10 })
  }
  jump.advance({ press: true, pull: 0, side: 2 })
  while (!jump.state.result) {
    jump.advance({ press: false, pull: 0, side: 2.1 })
  }
  return jump
}

test('explains a jump after a long wait on the bar', () => {
  const { state, commands } = jumpAfterWaiting(70)

  expect(explainJump(setup, commands, CALM).result).toEqual(state.result)
})

test('records nothing after the landing', () => {
  const { commands, advance } = jumpAfterWaiting(0)
  const recorded = commands.length
  advance(IDLE)

  expect(commands).toHaveLength(recorded)
})
