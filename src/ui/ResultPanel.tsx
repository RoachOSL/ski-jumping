import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { JumpExplanation } from '../simulation/explainJump.ts'
import { FlightGraph } from './FlightGraph.tsx'

type ResultPanelProps = {
  explanation: JumpExplanation
  isRecord: boolean
  onAgain: () => void
  onFromTop: () => void
}

const PARTS = ['inrun', 'takeOff', 'flight', 'landing', 'wind'] as const
const ON_TIME_MILLISECONDS = 15
const GOOD_LEAN_DEGREES = 3
const DEGREES = 180 / Math.PI

export function ResultPanel({
  explanation,
  isRecord,
  onAgain,
  onFromTop,
}: ResultPanelProps) {
  const { t, i18n } = useTranslation()
  const againRef = useRef<HTMLButtonElement>(null)
  const { result, metres } = explanation
  const metreFormat = new Intl.NumberFormat(i18n.language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  })
  const distanceFormat = new Intl.NumberFormat(i18n.language, {
    minimumFractionDigits: 1,
  })

  useEffect(() => {
    againRef.current?.focus()
  }, [])

  function describeTakeOff(): string {
    if (explanation.takeOffError === null) {
      return t('result.noTakeOff')
    }
    const milliseconds = Math.round(explanation.takeOffError * 1000)
    if (Math.abs(milliseconds) <= ON_TIME_MILLISECONDS) {
      return t('result.onTime')
    }
    return milliseconds < 0
      ? t('result.early', { milliseconds: -milliseconds })
      : t('result.late', { milliseconds })
  }

  function describePosition(): string {
    const degrees = Math.round(explanation.meanLeanError * DEGREES)
    const errorSize = Math.round(explanation.meanLeanErrorSize * DEGREES)
    if (errorSize <= GOOD_LEAN_DEGREES) {
      return t('result.good')
    }
    if (Math.abs(degrees) < errorSize / 2) {
      return t('result.unsteady', { degrees: errorSize })
    }
    return degrees > 0
      ? t('result.upright', { degrees })
      : t('result.flat', { degrees: -degrees })
  }

  return (
    <section className="result" aria-labelledby="result-title">
      <h2 id="result-title" className="visually-hidden">
        {t('result.title')}
      </h2>
      <p className="result-distance">
        {t('result.length', { metres: distanceFormat.format(result.distance) })}
      </p>
      <p className="result-landing">
        {t(`result.landing.${result.landingStyle}`)}
      </p>
      {result.fallCause && <p>{t(`result.fallCause.${result.fallCause}`)}</p>}
      {isRecord && <p className="result-record">{t('result.record')}</p>}
      <dl className="result-facts">
        <dt>{t('result.takeOff')}</dt>
        <dd>{describeTakeOff()}</dd>
        <dt>{t('result.position')}</dt>
        <dd>{describePosition()}</dd>
      </dl>
      <table>
        <caption>{t('result.metres')}</caption>
        <tbody>
          {PARTS.map((part) => (
            <tr key={part}>
              <th scope="row">{t(`result.part.${part}`)}</th>
              <td>
                {t('result.length', {
                  metres: metreFormat.format(metres[part]),
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <FlightGraph path={explanation.path} bestPath={explanation.bestPath} />
      <div className="result-actions">
        <button
          ref={againRef}
          type="button"
          className="primary"
          onClick={onAgain}
        >
          {t('result.again')}
        </button>
        <button type="button" onClick={onFromTop}>
          {t('result.fromTop')}
        </button>
      </div>
    </section>
  )
}
