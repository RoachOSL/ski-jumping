import { useImperativeHandle, useRef, type Ref } from 'react'
import { isRiding, type Phase } from '@/simulation/jump/jump.ts'
import { BalanceGauge } from './BalanceGauge.tsx'
import type { GaugeHandle } from './gaugeHandle.ts'
import { PositionGauge } from './PositionGauge.tsx'
import { SpeedRing } from './SpeedRing.tsx'
import { WindGauge } from './WindGauge.tsx'

type HudProps = {
  ref: Ref<GaugeHandle>
  phase: Phase
  isTraining: boolean
  isWatching: boolean
}

export function Hud({ ref, phase, isTraining, isWatching }: HudProps) {
  const speedRef = useRef<GaugeHandle>(null)
  const windRef = useRef<GaugeHandle>(null)
  const balanceRef = useRef<GaugeHandle>(null)
  const positionRef = useRef<GaugeHandle>(null)

  useImperativeHandle(ref, () => ({
    update(state) {
      speedRef.current?.update(state)
      windRef.current?.update(state)
      balanceRef.current?.update(state)
      if (state.phase === 'flight') {
        positionRef.current?.update(state)
      }
    },
  }))

  return (
    <div className="pointer-events-none absolute inset-0">
      <WindGauge ref={windRef} />
      {phase !== 'gate' && <SpeedRing ref={speedRef} />}
      {isRiding(phase) && !isWatching && <BalanceGauge ref={balanceRef} />}
      {isTraining && phase === 'flight' && <PositionGauge ref={positionRef} />}
    </div>
  )
}
