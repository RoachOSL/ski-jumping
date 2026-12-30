import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import type { Phase } from '../simulation/jump.ts'
import {
  ARC_CENTRE_X,
  ARC_CENTRE_Y,
  arcPath,
  balanceAngle,
  freeBalanceShare,
} from './balanceGauge.ts'
import type { GaugeHandle } from './gaugeHandle.ts'

type BalanceGaugeProps = { ref: Ref<GaugeHandle>; phase: Phase }

const BACK_ARC_SHARE = 1.05
const BACK_PATH = arcPath(BACK_ARC_SHARE)
const TRACK_PATH = arcPath(1)

export function BalanceGauge({ ref, phase }: BalanceGaugeProps) {
  const { t } = useTranslation()
  const svgRef = useRef<SVGSVGElement>(null)
  const markerRef = useRef<SVGRectElement>(null)
  const freeArc = arcPath(freeBalanceShare(phase))

  useImperativeHandle(ref, () => ({
    update({ balance, phase: currentPhase }) {
      svgRef.current?.toggleAttribute(
        'data-active',
        Math.abs(balance) <= freeBalanceShare(currentPhase),
      )
      markerRef.current?.setAttribute(
        'transform',
        `rotate(${balanceAngle(balance)} ${ARC_CENTRE_X} ${ARC_CENTRE_Y})`,
      )
    },
  }))

  return (
    <svg
      ref={svgRef}
      className="group absolute -bottom-0.5 left-1/2 h-24 w-100 -translate-x-1/2"
      viewBox="0 0 400 96"
      role="img"
      aria-label={t('hud.balance')}
    >
      <path
        className="fill-none stroke-background"
        strokeWidth="34"
        strokeOpacity="0.9"
        d={BACK_PATH}
      />
      <path
        className="fill-none stroke-gauge-track"
        strokeWidth="14"
        d={TRACK_PATH}
      />
      <path
        className="fill-none stroke-gauge-target-active opacity-0 blur-[2px] transition-opacity duration-300 motion-reduce:transition-none group-data-active:opacity-35"
        strokeWidth="22"
        d={freeArc}
      />
      <path
        className="fill-none stroke-gauge-target group-data-active:stroke-gauge-target-active"
        strokeWidth="14"
        d={freeArc}
      />
      <rect
        ref={markerRef}
        className="fill-foreground"
        x="193"
        y="34"
        width="14"
        height="44"
      />
    </svg>
  )
}
