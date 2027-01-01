import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { KILOMETRES_PER_HOUR } from '@/shared/exactMath.ts'
import { GaugeDial } from './GaugeDial.tsx'
import type { GaugeHandle } from './gaugeHandle.ts'
import { LitTarget } from './LitTarget.tsx'
import {
  RING_WIDTH,
  SEGMENT_COUNT,
  TARGET_END_PATHS,
  isBestSegment,
  litSegments,
  segmentPath,
  shownSpeed,
} from './speedRing.ts'
import { writeText } from './writeText.ts'

const SEGMENTS = [...Array(SEGMENT_COUNT).keys()]

function ColoredSegment({ segment }: { segment: number }) {
  const path = segmentPath(segment)
  return isBestSegment(segment) ? (
    <>
      <path
        className="fill-none stroke-gauge-target"
        strokeWidth={RING_WIDTH}
        d={path}
      />
      <LitTarget path={path} width={RING_WIDTH} />
    </>
  ) : (
    <path
      className="fill-none stroke-transparent group-data-active:stroke-gauge-speed"
      strokeWidth={RING_WIDTH}
      d={path}
    />
  )
}

export function SpeedRing({ ref }: { ref: Ref<GaugeHandle> }) {
  const { t } = useTranslation()
  const numberRef = useRef<HTMLSpanElement>(null)
  const coloredGroupRef = useRef<SVGGElement>(null)
  const segmentRefs = useRef<(SVGGElement | null)[]>([])

  useImperativeHandle(ref, () => ({
    update(state) {
      const speed = shownSpeed(state)
      writeText(
        numberRef.current,
        String(Math.round(speed * KILOMETRES_PER_HOUR)),
      )
      const lit = litSegments(speed)
      for (let segment = 0; segment < SEGMENT_COUNT; segment++) {
        segmentRefs.current[segment]?.toggleAttribute(
          'data-active',
          segment < lit,
        )
      }
      coloredGroupRef.current?.toggleAttribute(
        'data-after-edge',
        state.edgeSpeed > 0,
      )
    },
  }))

  return (
    <dl className="absolute right-6 bottom-16 m-0 size-37 tabular-nums">
      <dt className="sr-only">{t('hud.speed')}</dt>
      <dd className="relative m-0 size-full">
        <GaugeDial className="size-full">
          {SEGMENTS.map((segment) => (
            <path
              key={segment}
              className="fill-none stroke-gauge-track"
              strokeWidth={RING_WIDTH}
              d={segmentPath(segment)}
            />
          ))}
          <g
            ref={coloredGroupRef}
            className="transition-opacity duration-400 motion-reduce:transition-none data-after-edge:opacity-0"
          >
            {SEGMENTS.map((segment) => (
              <g
                key={segment}
                ref={(element) => {
                  segmentRefs.current[segment] = element
                }}
                className="group"
              >
                <ColoredSegment segment={segment} />
              </g>
            ))}
            {TARGET_END_PATHS.map((path) => (
              <path
                key={path}
                className="fill-none stroke-gauge-mark"
                strokeWidth="2"
                d={path}
              />
            ))}
          </g>
        </GaugeDial>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            ref={numberRef}
            className="text-[3.25rem]/none font-extrabold italic"
          >
            0
          </span>{' '}
          <span className="text-lg/none font-semibold text-muted-foreground">
            {t('hud.speedUnit')}
          </span>
        </div>
      </dd>
    </dl>
  )
}
