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
import { LitTarget } from './LitTarget.tsx'

const TRACK_WIDTH = 16
const OUTLINE_PATH = arcPath(1.056)
const BACK_PATH = arcPath(1.05)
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
        className="fill-none stroke-outline"
        strokeWidth="36"
        d={OUTLINE_PATH}
      />
      <path
        className="fill-none stroke-gauge-face"
        strokeWidth="32"
        d={BACK_PATH}
      />
      <path
        className="fill-none stroke-gauge-track"
        strokeWidth={TRACK_WIDTH}
        d={TRACK_PATH}
      />
      <path
        className="fill-none stroke-gauge-target"
        strokeWidth={TRACK_WIDTH}
        d={FREE_PATH}
      />
      <LitTarget path={FREE_PATH} width={TRACK_WIDTH} />
      {FREE_ENDS.map((balance) => (
        <rect
          key={balance}
          className="fill-gauge-mark"
          x="199"
          y="48"
          width="2"
          height="16"
          transform={rotationOf(balance)}
        />
      ))}
      <rect
        ref={markerRef}
        className="fill-gauge-mark stroke-gauge-face"
        x="195"
        y="35"
        width="10"
        height="42"
        rx="3"
        strokeWidth="2"
      />
    </svg>
  )
}
