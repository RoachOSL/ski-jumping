import { STEP } from './jump.ts'

const LONGEST_CATCH_UP = 0.25
const MILLISECONDS = 1000

export type StepClock = {
  restart: () => void
  passTime: (now: number, speed: number) => number
  runSteps: (now: number, advance: (stepEnd: number) => void) => void
  shareOfNextStep: () => number
}

export function createStepClock(): StepClock {
  let waitingTime = 0
  let elapsed = 0
  let previousFrame: number | null = null

  return {
    restart() {
      waitingTime = 0
    },
    passTime(now, speed) {
      const sinceFrame = (now - (previousFrame ?? now)) / MILLISECONDS
      elapsed = Math.min(sinceFrame, LONGEST_CATCH_UP) * speed
      previousFrame = now
      return elapsed
    },
    runSteps(now, advance) {
      waitingTime += elapsed
      while (waitingTime >= STEP) {
        waitingTime -= STEP
        advance(now - waitingTime * MILLISECONDS)
      }
    },
    shareOfNextStep: () => waitingTime / STEP,
  }
}
