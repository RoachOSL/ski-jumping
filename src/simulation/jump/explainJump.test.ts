import { expect, test } from 'vitest'
import { LARGE_HILL } from '../../content/hill.ts'
import { TUNING } from '../../content/tuning.ts'
import { CALM, type WindSetting } from '../../content/wind.ts'
import { GUSTY_WIND, steadyHeadwind } from '../../test/winds.ts'
import { explainJump } from './explainJump.ts'
import { createHill } from './hill.ts'
import { createJump, STEP, type Command, type JumpSetup } from './jump.ts'
import { playJump } from './computerPlayer.ts'
import { TEST_PLAYERS } from './testPlayers.ts'

const LATE_CLICK_STEPS = 12
const hill = createHill(LARGE_HILL)
const setup: JumpSetup = { hill, tuning: TUNING, wind: CALM, seed: 3 }

function explain(skill: keyof typeof TEST_PLAYERS, wind: WindSetting = CALM) {
  const windySetup = { ...setup, wind }
  const { jump, commands } = playJump(windySetup, TEST_PLAYERS[skill])
  return {
    state: jump.state,
    explanation: explainJump(windySetup, commands, CALM),
  }
}

test('explains the jump that was played', () => {
  const { state, explanation } = explain('average')

  expect(explanation.result).toEqual(state.result)
  expect(explanation.seed).toBe(setup.seed)
  expect(explanation.takeOffClick?.error).toBeCloseTo(
    state.takeOffError ?? NaN,
    9,
  )
})

test.each([
  { moment: 'a bit early', offset: -0.1, isCounted: true },
  { moment: 'a bit late', offset: 0.1, isCounted: true },
  { moment: 'far too early', offset: -0.7, isCounted: false },
  { moment: 'far too late', offset: 0.3, isCounted: false },
])('tells where a click $moment was', ({ offset, isCounted }) => {
  const { jump } = playJump(setup, TEST_PLAYERS.perfect)
  const clickStep = Math.round((jump.state.edgeTime + offset) / STEP)
  const clicked = recordWithoutTakeOffPress(0).map((command, index) =>
    index === clickStep ? { ...command, press: true } : command,
  )
  const { takeOffClick } = explainJump(setup, clicked, CALM)

  expect(takeOffClick?.isCounted).toBe(isCounted)
  expect(takeOffClick?.error).toBeCloseTo(offset, 1)
  expect(Math.sign(takeOffClick?.x ?? 0)).toBe(Math.sign(offset))
  expect(Math.abs((takeOffClick?.x ?? 0) / offset)).toBeGreaterThan(20)
})

test('tells that there was no click at the edge', () => {
  const { takeOffClick } = explainJump(
    setup,
    recordWithoutTakeOffPress(0),
    CALM,
  )

  expect(takeOffClick).toBeNull()
})

test('a basic player loses the most in the flight position', () => {
  const { metres, position } = explain('basic').explanation

  expect(metres.position).toBeLessThan(-25)
  expect(metres.position).toBeLessThan(metres.takeOff)
  expect(position?.whole.mean).toBeGreaterThan(0)
})

test.each([
  { direction: 'left', side: -0.6 },
  { direction: 'right', side: 0.6 },
])('separates a lean to the $direction from the position', ({ side }) => {
  const { jump, commands } = playJump(setup, TEST_PLAYERS.perfect)
  const edgeStep = Math.round(jump.state.edgeTime / STEP)
  const leaning = commands.map((command, index) =>
    index > edgeStep ? { ...command, side: command.side + side } : command,
  )
  const straight = explainJump(setup, commands, CALM)
  const crooked = explainJump(setup, leaning, CALM)

  expect(straight.metres.balance).toBeGreaterThan(-1)
  expect(crooked.metres.balance).toBeLessThan(-3)
  expect(crooked.metres.position).toBeCloseTo(straight.metres.position, 0)
  expect(Math.sign(crooked.balance?.whole.mean ?? 0)).toBe(Math.sign(side))
})

test('does not count balance after the click for landing', () => {
  const gusty = { ...setup, wind: GUSTY_WIND, seed: 88 }
  const { commands } = playJump(gusty, TEST_PLAYERS.average)
  const { metres, balance } = explainJump(gusty, commands, CALM)

  expect(balance?.whole.size).toBeLessThan(0.15)
  expect(metres.balance).toBeGreaterThan(-1)
})

test('a perfect player loses almost nothing', () => {
  const { metres } = explain('perfect').explanation

  expect(metres.takeOff).toBeGreaterThan(-1)
  expect(metres.position).toBeGreaterThan(-3)
  expect(metres.balance).toBeGreaterThan(-1)
  expect(metres.wind).toBe(0)
})

test.each([
  { reactionDelay: 0, atLeast: 0, atMost: 0 },
  { reactionDelay: 0.18, atLeast: -1, atMost: 0 },
  { reactionDelay: 0.5, atLeast: -20, atMost: -3 },
])(
  'compares a pull started $reactionDelay s after the edge with a good player',
  ({ reactionDelay, atLeast, atMost }) => {
    const skill = { ...TEST_PLAYERS.perfect, reactionDelay }
    const { commands } = playJump(setup, skill)
    const { position } = explainJump(setup, commands, CALM).metres

    expect(position).toBeGreaterThanOrEqual(atLeast)
    expect(position).toBeLessThanOrEqual(atMost)
  },
)

test('a click just after the edge never adds metres', () => {
  const takeOffs = Array.from({ length: 20 }, (_, index) => {
    const seededSetup = { ...setup, seed: index + 1 }
    const { commands } = playJump(seededSetup, TEST_PLAYERS['very-good'])
    return explainJump(seededSetup, commands, CALM).metres.takeOff
  })

  expect(Math.max(...takeOffs)).toBeLessThanOrEqual(0)
})

test('measures how long after the edge the jumper leaned forward', () => {
  const measureDelay = (reactionDelay: number) => {
    const skill = { ...TEST_PLAYERS.perfect, reactionDelay }
    return explainJump(setup, playJump(setup, skill).commands, CALM).leanDelay
  }
  const delay = measureDelay(0.2) ?? NaN

  expect(delay).toBeGreaterThan(0.2)
  expect(delay).toBeLessThan(0.4)
  expect(measureDelay(0.5)).toBeCloseTo(delay + 0.3, 1)
})

test('has no lean delay when the jumper never leaned forward', () => {
  const { commands } = playJump(setup, TEST_PLAYERS.perfect)
  const upright = commands.map((command) => ({ ...command, pull: 0 }))

  expect(explainJump(setup, upright, CALM).leanDelay).toBeNull()
})

test('names the metres lost on the inrun', () => {
  const { commands } = playJump(setup, TEST_PLAYERS.perfect)
  const crooked = commands.map((command, index) =>
    index === 0 ? command : { ...command, side: 0.7 },
  )
  const straight = explainJump(setup, commands, CALM).metres

  expect(straight.inrun).toBeGreaterThan(-1)
  expect(explainJump(setup, crooked, CALM).metres.inrun).toBeLessThan(-8)
})

test('shows the metres given by the wind', () => {
  expect(
    explain('very-good', steadyHeadwind(2)).explanation.metres.wind,
  ).toBeGreaterThan(3)
})

test.each([
  { name: 'gives', headwind: 1.5 },
  { name: 'takes', headwind: -1.5 },
])(
  'the wind $name the same metres when the jumper ignores it',
  ({ headwind }) => {
    const windySetup = { ...setup, wind: steadyHeadwind(headwind) }
    const explainWith = (ignoresWind: boolean) =>
      explainJump(
        windySetup,
        playJump(windySetup, { ...TEST_PLAYERS.perfect, ignoresWind }).commands,
        CALM,
      ).metres
    const reacting = explainWith(false)
    const ignoring = explainWith(true)

    expect(ignoring.wind).toBeCloseTo(reacting.wind, 0)
    expect(Math.sign(reacting.wind)).toBe(Math.sign(headwind))
    expect(ignoring.position).toBeLessThan(reacting.position - 1)
  },
)

test.each([
  { name: 'a headwind', headwind: 2 },
  { name: 'a tailwind', headwind: -1 },
])('measures $name in the whole flight', ({ headwind }) => {
  const { explanation } = explain('very-good', steadyHeadwind(headwind))

  expect(
    explanation.flightWind.every((sample) => sample.headwind === headwind),
  ).toBe(true)
})

test('measures the wind also at the place of the landing', () => {
  const { flightWind, result } = explain('average', GUSTY_WIND).explanation

  expect(flightWind.at(-1)?.distance).toBe(result.exactDistance)
})

test('a fall names its cause', () => {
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
    landingFault: 'no-landing',
  })
  expect(explainJump(setup, lateClick, CALM).result).toMatchObject({
    landingStyle: 'fall',
    landingFault: 'late-landing',
  })
})

test('the path begins at the edge and ends on the snow', () => {
  const { path, result } = explain('average').explanation

  expect(path[0]?.height).toBeGreaterThan(2)
  expect(path.at(-1)).toEqual({ distance: result.exactDistance, height: 0 })
})

function recordWithoutTakeOffPress(pullOffset: number): Command[] {
  const { jump, commands } = playJump(setup, TEST_PLAYERS.perfect)
  const lastTakeOffStep = Math.round((jump.state.edgeTime + 0.2) / STEP)
  return commands.map((command, index) => ({
    ...command,
    press: command.press && (index === 0 || index > lastTakeOffStep),
    pull: command.pull + pullOffset,
  }))
}

test('a missed take-off costs the same wherever the mouse was', () => {
  const { metres } = explainJump(setup, recordWithoutTakeOffPress(0), CALM)
  const moved = explainJump(setup, recordWithoutTakeOffPress(0.8), CALM)

  expect(metres.takeOff).toBeLessThan(-20)
  expect(moved.metres.takeOff).toBeCloseTo(metres.takeOff, 6)
  expect(moved.metres.position).toBeCloseTo(metres.position, 6)
})

test('a second click after the edge changes nothing', () => {
  const { jump, commands } = playJump(setup, TEST_PLAYERS.perfect)
  const secondClick = Math.round((jump.state.edgeTime + 0.25) / STEP)
  const clickedTwice = commands.map((command, index) =>
    index === secondClick ? { ...command, press: true } : command,
  )

  expect(explainJump(setup, clickedTwice, CALM).metres).toEqual(
    explainJump(setup, commands, CALM).metres,
  )
})

test('a slow inrun does not count as a bad flight', () => {
  const slowSetup = {
    ...setup,
    tuning: { ...TUNING, inrunDriftShare: 3, inrunImbalanceDragArea: 1 },
  }
  const { commands } = playJump(slowSetup, {
    ...TEST_PLAYERS.perfect,
    correctsInrun: false,
  })
  const { metres } = explainJump(slowSetup, commands, CALM)

  expect(metres.inrun).toBeLessThan(-20)
  expect(metres.position).toBeGreaterThan(-5)
})

test('does not judge the position in a flight that was too short', () => {
  const { jump, commands } = playJump(setup, TEST_PLAYERS.perfect)
  const landingPress = Math.round((jump.state.edgeTime + 0.52) / STEP)
  const landedAtOnce = commands.map((command, index) => ({
    ...command,
    press: command.press || index >= landingPress,
  }))

  const { position, balance } = explainJump(setup, landedAtOnce, CALM)
  expect(position).toBeNull()
  expect(balance).toBeNull()
})
