import { timeSincePush, type JumpState } from '../simulation/jump/jump.ts'

const HIGHEST_AFTER_SECONDS = 0.7

type TakeOff = Pick<
  JumpState,
  'takeOffSpeed' | 'takeOffPressTime' | 'edgeTime' | 'time'
>

export function takeOffRise(takeOff: TakeOff): number {
  const sincePush = timeSincePush(takeOff)
  return (
    takeOff.takeOffSpeed *
    sincePush *
    Math.exp(-sincePush / HIGHEST_AFTER_SECONDS)
  )
}
