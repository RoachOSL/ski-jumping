import type { JumpState } from '../simulation/jump.ts'

const HIGHEST_AFTER_SECONDS = 0.7

type TakeOff = Pick<
  JumpState,
  'takeOffSpeed' | 'takeOffPressTime' | 'edgeTime' | 'time'
>

export function takeOffRise(takeOff: TakeOff): number {
  const { takeOffSpeed, takeOffPressTime, edgeTime, time } = takeOff
  const pushTime = Math.max(edgeTime, takeOffPressTime ?? edgeTime)
  const sincePush = Math.max(0, time - pushTime)
  return takeOffSpeed * sincePush * Math.exp(-sincePush / HIGHEST_AFTER_SECONDS)
}
