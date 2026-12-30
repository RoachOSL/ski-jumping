import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { TUNING } from '../content/tuning.ts'
import type { Phase } from '../simulation/jump.ts'
import type { GaugeHandle } from './gaugeHandle.ts'

type BalanceGaugeProps = { ref: Ref<GaugeHandle>; phase: Phase }

const INRUN_FIELD = {
  insetInline: `${50 - TUNING.inrunFreeBalanceShare * 50}%`,
}

export function BalanceGauge({ ref, phase }: BalanceGaugeProps) {
  const { t } = useTranslation()
  const markerRef = useRef<HTMLDivElement>(null)

  useImperativeHandle(ref, () => ({
    update({ balance }) {
      if (markerRef.current) {
        markerRef.current.style.left = `${50 + balance * 50}%`
      }
    },
  }))

  return (
    <div
      className="absolute bottom-6 left-1/2 h-3.5 w-65 -translate-x-1/2 bg-gauge-track"
      role="img"
      aria-label={t('hud.balance')}
    >
      <div
        className="absolute inset-y-0 inset-x-[39.5%] bg-gauge-target"
        style={phase === 'inrun' ? INRUN_FIELD : undefined}
      />
      <div
        ref={markerRef}
        className="absolute -top-1.25 left-1/2 h-6 w-2 -translate-x-1/2 bg-foreground"
      />
    </div>
  )
}
