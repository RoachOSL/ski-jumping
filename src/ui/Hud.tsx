import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { TUNING } from '../content/tuning.ts'
import { clamp, DEGREE, KILOMETRES_PER_HOUR } from '../simulation/exactMath.ts'
import { isRiding, type JumpState, type Phase } from '../simulation/jump.ts'
import { WindGauge, type WindGaugeHandle } from './WindGauge.tsx'
import { writeText } from './writeText.ts'

export type HudHandle = { update: (state: JumpState) => void }

type HudProps = {
  ref: Ref<HudHandle>
  phase: Phase
  isTraining: boolean
}

const SHOWN_LEAN_ERROR_DEGREES = 12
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
      move(leanRef.current, 'top', leanShare(state.lean - state.bestLean))
    },
  }))

  return (
    <div className="hud">
      <div className="readings">
        <WindGauge ref={windRef} />
        <dl>
          <dt>{t('hud.speed')}</dt>
          <dd>
            <span ref={speedRef} /> {t('hud.speedUnit')}
          </dd>
        </dl>
      </div>
      <div
        className="balance"
        hidden={!isRiding(phase)}
        role="img"
        aria-label={t('hud.balance')}
      >
        <div
          className="balance-centre"
          style={phase === 'inrun' ? INRUN_FIELD : undefined}
        />
        <div ref={balanceRef} className="balance-marker" />
      </div>
      <div className="lean" hidden={!isTraining || phase !== 'flight'}>
        <span>{t('hud.tooUpright')}</span>
        <div className="lean-scale" role="img" aria-label={t('hud.position')}>
          <div className="lean-best" />
          <div ref={leanRef} className="lean-marker" />
        </div>
        <span>{t('hud.tooFlat')}</span>
      </div>
    </div>
  )
}

function leanShare(leanError: number): number {
  const share = 0.5 - leanError / (2 * SHOWN_LEAN_ERROR_DEGREES * DEGREE)
  return clamp(share, 0, 1) * 100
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
