import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { KILOMETRES_PER_HOUR } from '@/simulation/exactMath.ts'
import { isRiding, type Phase } from '@/simulation/jump/jump.ts'
import { BalanceGauge } from './BalanceGauge.tsx'
import type { GaugeHandle } from './gaugeHandle.ts'
import { PositionGauge } from './PositionGauge.tsx'
import { WindGauge } from './WindGauge.tsx'
import { writeText } from './writeText.ts'

type HudProps = {
  ref: Ref<GaugeHandle>
  phase: Phase
  isTraining: boolean
  isWatching: boolean
}

export function Hud({ ref, phase, isTraining, isWatching }: HudProps) {
  const { t } = useTranslation()
  const speedRef = useRef<HTMLSpanElement>(null)
  const windRef = useRef<GaugeHandle>(null)
  const balanceRef = useRef<GaugeHandle>(null)
  const positionRef = useRef<GaugeHandle>(null)

  useImperativeHandle(ref, () => ({
    update(state) {
      writeText(
        speedRef.current,
        String(Math.round(state.speed * KILOMETRES_PER_HOUR)),
      )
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
      <dl
        className="absolute right-6 bottom-6 m-0 px-6.5 tabular-nums"
        hidden={phase === 'gate'}
      >
        <dt className="sr-only">{t('hud.speed')}</dt>
        <dd className="m-0 text-lg text-shadow-on-scene">
          <span
            ref={speedRef}
            className="mr-1.5 text-[3.875rem]/none font-extrabold italic"
          />{' '}
          {t('hud.speedUnit')}
        </dd>
      </dl>
      {isRiding(phase) && !isWatching && <BalanceGauge ref={balanceRef} />}
      {isTraining && phase === 'flight' && <PositionGauge ref={positionRef} />}
    </div>
  )
}
