import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { TUNING } from '../content/tuning.ts'
import { KILOMETRES_PER_HOUR } from '../simulation/exactMath.ts'
import { isRiding, type JumpState, type Phase } from '../simulation/jump.ts'
import { leanMarkerShare } from './leanGauge.ts'
import { WindGauge, type WindGaugeHandle } from './WindGauge.tsx'
import { writeText } from './writeText.ts'

export type HudHandle = { update: (state: JumpState) => void }

type HudProps = {
  ref: Ref<HudHandle>
  phase: Phase
  isTraining: boolean
}

const INRUN_FIELD = {
  insetInline: `${50 - TUNING.inrunFreeBalanceShare * 50}%`,
}

export function Hud({ ref, phase, isTraining }: HudProps) {
  const { t } = useTranslation()
  const speedRef = useRef<HTMLSpanElement>(null)
  const windRef = useRef<WindGaugeHandle>(null)
  const balanceRef = useRef<HTMLDivElement>(null)
  const leanRef = useRef<HTMLDivElement>(null)

  useImperativeHandle(ref, () => ({
    update(state) {
      writeText(
        speedRef.current,
        String(Math.round(state.speed * KILOMETRES_PER_HOUR)),
      )
      windRef.current?.update(state)
      move(balanceRef.current, 'left', 50 + state.balance * 50)
      move(
        leanRef.current,
        'top',
        leanMarkerShare(state.lean - state.bestLean) * 100,
      )
    },
  }))

  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="absolute bottom-5 left-5 flex items-center gap-6 rounded-[10px] bg-panel py-2.5 pr-4.5 pl-3 tabular-nums">
        <WindGauge ref={windRef} />
        <dl className="m-0">
          <dt className="text-muted-foreground">{t('hud.speed')}</dt>
          <dd className="m-0">
            <span ref={speedRef} /> {t('hud.speedUnit')}
          </dd>
        </dl>
      </div>
      <div
        className="absolute bottom-21 left-1/2 h-3.5 w-65 -translate-x-1/2 rounded-full bg-panel data-[phase=inrun]:bottom-25"
        data-phase={phase}
        hidden={!isRiding(phase)}
        role="img"
        aria-label={t('hud.balance')}
      >
        <div
          className="absolute inset-y-0 inset-x-[39.5%] rounded-full bg-gauge-track"
          style={phase === 'inrun' ? INRUN_FIELD : undefined}
        />
        <div
          ref={balanceRef}
          className="absolute -top-1.25 left-1/2 h-6 w-2 -translate-x-1/2 rounded-sm border border-background bg-primary"
        />
      </div>
      <div
        className="absolute top-1/2 right-10 grid -translate-y-1/2 justify-items-center gap-2 rounded-[10px] bg-panel px-3 py-2.5"
        hidden={!isTraining || phase !== 'flight'}
      >
        <span>{t('hud.tooUpright')}</span>
        <div
          className="relative h-65 w-3.5 rounded-full bg-border"
          role="img"
          aria-label={t('hud.position')}
        >
          <div className="absolute top-1/2 left-0 h-9 w-3.5 -translate-y-1/2 rounded-full bg-gauge-target" />
          <div
            ref={leanRef}
            className="absolute -left-1.5 h-2 w-6.5 -translate-y-1/2 rounded-sm border border-background bg-primary"
          />
        </div>
        <span>{t('hud.tooFlat')}</span>
      </div>
    </div>
  )
}

function move(
  element: HTMLElement | null,
  edge: 'left' | 'top',
  percent: number,
) {
  if (element) {
    element.style[edge] = `${percent}%`
  }
}
