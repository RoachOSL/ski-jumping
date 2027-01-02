import { useLayoutEffect, useRef, useState } from 'react'
import type { Athlete } from '@/content/competition.ts'
import { shortenFirstName } from './shortenFirstName.ts'
import { splitNamesakeNumber } from '@/ui/shared/utils/splitNamesakeNumber.ts'

type FittingNameProps = {
  athlete: Pick<Athlete, 'name' | 'firstName' | 'lastName'>
}

export function FittingName({ athlete }: FittingNameProps) {
  const { ownName, namesakeNumber } = splitNamesakeNumber(athlete.name)
  const shortName = shortenFirstName(athlete)
  const containerRef = useRef<HTMLSpanElement>(null)
  const measurementRef = useRef<HTMLSpanElement>(null)
  const [isShortened, setIsShortened] = useState(false)

  useLayoutEffect(() => {
    const container = containerRef.current
    const measurement = measurementRef.current
    if (!container || !measurement) return

    function update(container: HTMLElement, measurement: HTMLElement) {
      setIsShortened(measurement.offsetWidth > container.clientWidth)
    }

    update(container, measurement)
    const observer = new ResizeObserver(() => update(container, measurement))
    observer.observe(container)
    return () => observer.disconnect()
  }, [athlete.name])

  return (
    <span ref={containerRef} className="relative flex min-w-0 items-center">
      {isShortened ? (
        <>
          <span className="sr-only">{ownName}</span>
          <span aria-hidden className="min-w-0 truncate">
            {shortName}
          </span>
        </>
      ) : (
        <span className="min-w-0 truncate">{ownName}</span>
      )}
      <span className="shrink-0 whitespace-pre">{namesakeNumber}</span>
      <span
        ref={measurementRef}
        aria-hidden
        className="invisible absolute whitespace-nowrap"
      >
        {ownName}
        {namesakeNumber}
      </span>
    </span>
  )
}
