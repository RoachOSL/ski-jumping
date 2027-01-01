import {
  playJump,
  type PlayerSkill,
} from '../../simulation/jump/computerPlayer.ts'
import { createJump, type JumpSetup } from '../../simulation/jump/jump.ts'

const OPENING_TIME = 0.9

export function leansInFlight(setup: JumpSetup, skill: PlayerSkill): number[] {
  const { commands } = playJump(setup, skill)
  const jump = createJump(setup)
  const leans: number[] = []
  for (const command of commands) {
    jump.advance(command)
    const { phase, time, edgeTime, landingPressTime, lean } = jump.state
    const isSettled = time - edgeTime > OPENING_TIME
    if (phase === 'flight' && isSettled && landingPressTime === null) {
      leans.push(lean)
    }
  }
  return leans
}
