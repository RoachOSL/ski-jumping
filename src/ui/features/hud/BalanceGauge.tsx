import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ARC_CENTRE_X,
  ARC_CENTRE_Y,
  arcPath,
  balanceAngle,
  FREE_BALANCE_SHARE,
} from './balanceGauge.ts'
import type { GaugeHandle } from './gaugeHandle.ts'

const BACK_ARC_SHARE = 1.05
const BACK_PATH = arcPath(BACK_ARC_SHARE)
const TRACK_PATH = arcPath(1)
const FREE_PATH = arcPath(FREE_BALANCE_SHARE)
const FREE_ENDS = [-FREE_BALANCE_SHARE, FREE_BALANCE_SHARE]

function rotationOf(balance: number): string {
  return `rotate(${balanceAngle(balance)} ${ARC_CENTRE_X} ${ARC_CENTRE_Y})`
}

export function BalanceGauge({ ref }: { ref: Ref<GaugeHandle> }) {
  const { t } = useTranslation()
  const svgRef = useRef<SVGSVGElement>(null)
  const markerRef = useRef<SVGRectElement>(null)

  useImperativeHandle(ref, () => ({
    update({ balance }) {
      svgRef.current?.toggleAttribute(
        'data-active',
        Math.abs(balance) <= FREE_BALANCE_SHARE,
      )
      markerRef.current?.setAttribute('transform', rotationOf(balance))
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
        className="fill-none stroke-gauge-target-active opacity-0 blur-[1px] transition-opacity duration-300 motion-reduce:transition-none group-data-active:opacity-35"
        strokeWidth="17"
        d={FREE_PATH}
      />
      <path
        className="fill-none stroke-gauge-target group-data-active:stroke-gauge-target-active"
        strokeWidth="14"
        d={FREE_PATH}
      />
      {FREE_ENDS.map((balance) => (
        <rect
          key={balance}
          className="fill-gauge-mark"
          x="199"
          y="49"
          width="2"
          height="14"
          transform={rotationOf(balance)}
        />
      ))}
      <rect
        ref={markerRef}
        className="fill-gauge-mark stroke-background"
        x="195"
        y="36"
        width="10"
        height="40"
        rx="3"
        strokeWidth="2"
      />
    </svg>
  )
}
