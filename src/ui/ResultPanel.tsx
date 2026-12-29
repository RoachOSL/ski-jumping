import type { TFunction } from 'i18next'
import { Fragment, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { TUNING } from '../content/tuning.ts'
import { DEGREE } from '../simulation/exactMath.ts'
import type {
  ExplainedClick,
  JumpExplanation,
} from '../simulation/explainJump.ts'
import type { FlightErrors } from '../simulation/flightErrors.ts'
import { Button } from './Button.tsx'
import { Panel } from './Panel.tsx'
import { FlightGraph } from './FlightGraph.tsx'
import { TakeOffStrip } from './TakeOffStrip.tsx'
import { FLIGHT_PARTS, rateError, type FlightPart } from './flightRating.ts'
import { chooseFlightTip } from './flightTip.ts'

type ResultPanelProps = {
  explanation: JumpExplanation
  isRecord: boolean
  showsClickMark: boolean
  onAgain: () => void
}

const EXPLAINED_PARTS = [
  'inrun',
  'takeOff',
  ...FLIGHT_PARTS,
  'landing',
  'wind',
] as const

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
    <Panel
      className="absolute top-18 right-4 max-h-[calc(100dvh-88px)] w-100 overflow-auto rounded-[14px] p-5"
      aria-labelledby="result-title"
    >
      <h2 id="result-title" className="sr-only">
        {t('result.title')}
      </h2>
      <p className="m-0 text-5xl/[1.1] font-bold">
        {t('result.length', { metres: distanceFormat.format(result.distance) })}
      </p>
      <p className="m-0">{t(`result.landing.${result.landingStyle}`)}</p>
      {result.fallCause && (
        <p className="m-0">{t(`result.fallCause.${result.fallCause}`)}</p>
      )}
      {isRecord && <p className="m-0 text-primary">{t('result.record')}</p>}
      <dl className="my-3.5 grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1">
        <dt className="text-muted-foreground">{t('result.takeOff')}</dt>
        <dd className="m-0 text-right">
          {describeTakeOff(takeOffClick, distanceFormat, t)}
        </dd>
        {FLIGHT_PARTS.map((part) => (
          <Fragment key={part}>
            <dt className="text-muted-foreground">
              {t(`result.part.${part}`)}
            </dt>
            <dd className="m-0 text-right">
              {describeFlightPart(explanation[part], part, t)}
            </dd>
          </Fragment>
        ))}
      </dl>
      {showsClickMark && takeOffClick && <TakeOffStrip x={takeOffClick.x} />}
      <MetresTable metres={explanation.metres} />
      <FlightTip explanation={explanation} />
      <FlightGraph path={explanation.path} bestPath={explanation.bestPath} />
      <div className="sticky -bottom-5 -mx-5 -mb-5 bg-background px-5 pt-2.5 pb-5">
        <Button
          ref={againRef}
          type="button"
          variant="primary"
          onClick={onAgain}
        >
          {t('result.again')}
        </Button>
      </div>
    </Panel>
  )
}

function FlightTip({ explanation }: Pick<ResultPanelProps, 'explanation'>) {
  const { t } = useTranslation()
  const tip = chooseFlightTip(explanation, explanation.result.landingStyle)
  if (!tip) {
    return null
  }
  const moment = t(`result.tip.moment.${tip.moment}`)
  return <p className="my-3.5">{t(`result.tip.${tip.mistake}`, { moment })}</p>
}

function MetresTable({ metres }: Pick<JumpExplanation, 'metres'>) {
  const { t, i18n } = useTranslation()
  const metreFormat = new Intl.NumberFormat(i18n.language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  })

  return (
    <table className="w-full border-collapse tabular-nums">
      <caption className="pb-1 text-left font-semibold">
        {t('result.metres')}
      </caption>
      <tbody>
        {EXPLAINED_PARTS.map((part) => (
          <tr key={part}>
            <th
              className="px-0 py-0.75 text-left font-normal text-muted-foreground"
              scope="row"
            >
              {t(`result.part.${part}`)}
            </th>
            <td className="text-right">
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

function describeFlightPart(
  errors: FlightErrors | null,
  part: FlightPart,
  t: TFunction,
): string {
  if (!errors) {
    return t('result.notRated')
  }
  const { mean, size } = errors.whole
  const rating = rateError(errors.whole, part)
  if (rating === 'unsteady' || rating === 'upright' || rating === 'flat') {
    const error = rating === 'unsteady' ? size : Math.abs(mean)
    return t(`result.rating.${rating}`, { degrees: Math.round(error / DEGREE) })
  }
  return t(`result.rating.${rating}`)
}
