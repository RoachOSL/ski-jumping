import { expect, test } from 'vitest'
import { LARGE_HILL } from '../content/hill.ts'
import { TUNING } from '../content/tuning.ts'
import { CALM, type WindSetting } from '../content/wind.ts'
import { explainJump } from './explainJump.ts'
import { createHill } from './hill.ts'
import { createJump, type JumpSetup } from './jump.ts'
import { playJump, TEST_PLAYERS } from './testPlayers.ts'

const LATE_CLICK_STEPS = 12
const hill = createHill(LARGE_HILL)

function explain(skill: keyof typeof TEST_PLAYERS, wind: WindSetting = CALM) {
  const setup: JumpSetup = { hill, tuning: TUNING, wind, seed: 3 }
  const { jump, commands } = playJump(setup, TEST_PLAYERS[skill])
  return { state: jump.state, explanation: explainJump(setup, commands, CALM) }
}

test('explains the jump that was played', () => {
  const { state, explanation } = explain('average')

  expect(explanation.result).toEqual(state.result)
  expect(explanation.takeOffError).toBe(state.takeOffError)
})

test('a basic player loses the most in the flight position', () => {
  const { metres, meanLeanError } = explain('basic').explanation

  expect(metres.flight).toBeLessThan(-25)
  expect(metres.flight).toBeLessThan(metres.takeOff)
  expect(meanLeanError).toBeGreaterThan(0)
})

test('a perfect player loses almost nothing', () => {
  const { metres } = explain('perfect').explanation

  expect(metres.takeOff).toBeGreaterThan(-1)
  expect(metres.flight).toBeGreaterThan(-3)
  expect(metres.wind).toBe(0)
})

test('names the metres lost on the inrun', () => {
  const setup: JumpSetup = { hill, tuning: TUNING, wind: CALM, seed: 3 }
  const { commands } = playJump(setup, TEST_PLAYERS.perfect)
  const crooked = commands.map((command, index) =>
    index === 0 ? command : { ...command, side: 0.7 },
  )
  const straight = explainJump(setup, commands, CALM).metres

  expect(straight.inrun).toBeGreaterThan(-1)
  expect(explainJump(setup, crooked, CALM).metres.inrun).toBeLessThan(-8)
})

test('shows the metres given by the wind', () => {
  const headwind: WindSetting = { id: 'steady', headwind: 2, gustStrength: 0 }

  expect(
    explain('very-good', headwind).explanation.metres.wind,
  ).toBeGreaterThan(3)
})

test('a fall names its cause', () => {
  const setup: JumpSetup = { hill, tuning: TUNING, wind: CALM, seed: 3 }
  const { commands } = playJump(setup, TEST_PLAYERS.perfect)
  const landingPress = commands.findLastIndex(
    ({ press }, index) => press && !commands[index - 1]?.press,
  )
  const flying = commands.slice(0, landingPress)
  const last = flying.at(-1)
  if (!last) {
    throw new Error('The perfect player has to fly before landing')
  }
  const untilGround = [...flying]
  const { state, advance } = createJump(setup)
  flying.forEach(advance)
  while (!state.result) {
    advance(last)
    untilGround.push(last)
  }
  const lateClick = untilGround.map((command, index) =>
    index >= untilGround.length - LATE_CLICK_STEPS
      ? { ...command, press: true }
      : command,
  )

  expect(explainJump(setup, untilGround, CALM).result).toMatchObject({
    landingStyle: 'fall',
    fallCause: 'no-landing',
  })
  expect(explainJump(setup, lateClick, CALM).result).toMatchObject({
    landingStyle: 'fall',
    fallCause: 'late-landing',
  })
})

test('the path begins at the edge and ends on the snow', () => {
  const { path, result } = explain('average').explanation

  expect(path[0]?.height).toBeGreaterThan(2)
  expect(path.at(-1)).toEqual({ distance: result.exactDistance, height: 0 })
})
