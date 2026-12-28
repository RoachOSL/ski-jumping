import type { TFunction } from 'i18next'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { TUNING } from '../content/tuning.ts'
import { DEGREE } from '../simulation/exactMath.ts'
import type {
  ExplainedClick,
  JumpExplanation,
} from '../simulation/explainJump.ts'
import { FlightGraph } from './FlightGraph.tsx'
import { TakeOffStrip } from './TakeOffStrip.tsx'

type ResultPanelProps = {
  explanation: JumpExplanation
  isRecord: boolean
  showsClickMark: boolean
  onAgain: () => void
}

const PARTS = ['inrun', 'takeOff', 'flight', 'landing', 'wind'] as const
const GOOD_LEAN_DEGREES = 1

export function ResultPanel({
  explanation,
  isRecord,
  showsClickMark,
  onAgain,
}: ResultPanelProps) {
  const { t, i18n } = useTranslation()
  const againRef = useRef<HTMLButtonElement>(null)
  const { result, takeOffClick } = explanation
  const distanceFormat = new Intl.NumberFormat(i18n.language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })

  useEffect(() => {
    againRef.current?.focus()
  }, [])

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
        <dd>{describeTakeOff(takeOffClick, distanceFormat, t)}</dd>
        <dt>{t('result.position')}</dt>
        <dd>{describePosition(explanation, t)}</dd>
      </dl>
      {showsClickMark && takeOffClick && <TakeOffStrip x={takeOffClick.x} />}
      <MetresTable metres={explanation.metres} />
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
      </div>
    </section>
  )
}

function MetresTable({ metres }: Pick<JumpExplanation, 'metres'>) {
  const { t, i18n } = useTranslation()
  const metreFormat = new Intl.NumberFormat(i18n.language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  })

  return (
    <table>
      <caption>{t('result.metres')}</caption>
      <tbody>
        {PARTS.map((part) => (
          <tr key={part}>
            <th scope="row">{t(`result.part.${part}`)}</th>
            <td>
              {t('result.length', { metres: metreFormat.format(metres[part]) })}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function describeTakeOff(
  click: ExplainedClick | null,
  distanceFormat: Intl.NumberFormat,
  t: TFunction,
): string {
  if (!click) {
    return t('result.noTakeOff')
  }
  if (Math.abs(click.error) <= TUNING.perfectTakeOffTimeError) {
    return t('result.onTime')
  }
  const timing = click.error < 0 ? 'early' : 'late'
  const text = t(`result.${timing}`, {
    metres: distanceFormat.format(Math.abs(click.x)),
    milliseconds: Math.round(Math.abs(click.error) * 1000),
  })
  return click.isCounted ? text : t('result.withoutPush', { text })
}

function describePosition(
  { meanLeanError, meanLeanErrorSize }: JumpExplanation,
  t: TFunction,
): string {
  if (meanLeanError === null || meanLeanErrorSize === null) {
    return t('result.noPosition')
  }
  const degrees = Math.round(meanLeanError / DEGREE)
  const errorSize = Math.round(meanLeanErrorSize / DEGREE)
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
