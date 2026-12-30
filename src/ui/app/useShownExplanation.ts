import { useEffect, useState } from 'react'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import type { JumpMode } from './JumpModeSwitch.tsx'

const LANDING_VIEW_MILLISECONDS = 1000

export function useShownExplanation(
  explanation: JumpExplanation | null,
  mode: JumpMode,
): JumpExplanation | null {
  const [seenLanding, setSeenLanding] = useState<JumpExplanation | null>(null)
  const coversLanding = mode === 'training'

  useEffect(() => {
    if (!explanation || !coversLanding) {
      return
    }
    const timer = setTimeout(
      () => setSeenLanding(explanation),
      LANDING_VIEW_MILLISECONDS,
    )
    return () => clearTimeout(timer)
  }, [explanation, coversLanding])

  return coversLanding && seenLanding !== explanation ? null : explanation
}
