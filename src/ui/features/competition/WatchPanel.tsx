import { useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import { Button } from '@/ui/shared/Button.tsx'
import { createOneDecimalFormat } from '@/ui/shared/oneDecimalFormat.ts'
import { OptionSwitch } from '@/ui/shared/OptionSwitch.tsx'
import { Panel } from '@/ui/shared/Panel.tsx'
import { Country } from './Country.tsx'

const TITLE_ID = 'watch-title'
const WATCH_SPEEDS = [1, 2, 4]

type WatchPanelProps = {
  athlete: Athlete
  speed: number
  isJumping: boolean
  isPlayerStillToJump: boolean
  place: number | null
  lengthToLead: number | null
  onSpeedChange: (speed: number) => void
  onSkipJump: () => void
  onSkipRivals: () => void
}

export function WatchPanel({
  athlete,
  speed,
  isJumping,
  isPlayerStillToJump,
  place,
  lengthToLead,
  onSpeedChange,
  onSkipJump,
  onSkipRivals,
}: WatchPanelProps) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)
  const isShowingLine = isJumping && (place !== null || lengthToLead !== null)

  return (
    <Panel
      className={`absolute left-1/2 grid w-120 -translate-x-1/2 gap-3 p-3 ${isJumping ? 'bottom-6' : 'bottom-56 grid-cols-[11rem_1fr]'}`}
      aria-labelledby={TITLE_ID}
    >
      <h2
        id={TITLE_ID}
        className={
          isJumping
            ? 'm-0 flex items-center justify-between gap-4 text-[1.375rem]/tight font-bold'
            : 'sr-only'
        }
      >
        {athlete.name}
        <Country code={athlete.country} />
      </h2>
      {isShowingLine && (
        <InfoLine place={place} lengthToLead={lengthToLead} format={format} />
      )}
      <OptionSwitch
        label={t('watch.speed')}
        options={WATCH_SPEEDS}
        value={speed}
        textOf={(option) => t('watch.times', { speed: option })}
        onChange={onSpeedChange}
        className="grid h-11 grid-cols-3 bg-background/40"
      />
      <div className="flex gap-3">
        <Button
          className="h-11 flex-auto whitespace-nowrap"
          onClick={onSkipRivals}
        >
          {t(
            isPlayerStillToJump ? 'watch.skipToPlayer' : 'watch.skipToResults',
          )}
        </Button>
        {isJumping && (
          <Button
            className="h-11 flex-auto whitespace-nowrap"
            onClick={onSkipJump}
          >
            {t('watch.skipJump')}
          </Button>
        )}
      </div>
    </Panel>
  )
}

type InfoLineProps = {
  place: number | null
  lengthToLead: number | null
  format: Intl.NumberFormat
}

function InfoLine({ place, lengthToLead, format }: InfoLineProps) {
  const { t } = useTranslation()

  return (
    <p className="m-0 flex justify-between gap-4 text-lg">
      {place !== null && <span>{t('watch.placeSoFar', { place })}</span>}
      {lengthToLead !== null && (
        <span>
          {t('watch.toLead', {
            length: t('result.length', { metres: format.format(lengthToLead) }),
          })}
        </span>
      )}
    </p>
  )
}
