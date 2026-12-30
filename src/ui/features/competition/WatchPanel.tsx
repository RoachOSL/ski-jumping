import { useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import { Button, HOVER_GLOW } from '@/ui/shared/Button.tsx'
import { Panel } from '@/ui/shared/Panel.tsx'
import { Country } from './Country.tsx'

const TITLE_ID = 'watch-title'
const WATCH_SPEEDS = [1, 2, 4]

type WatchPanelProps = {
  athlete: Athlete
  speed: number
  isJumping: boolean
  isPlayerNext: boolean
  onSpeedChange: (speed: number) => void
  onSkipJump: () => void
  onSkipRivals: () => void
}

export function WatchPanel({
  athlete,
  speed,
  isJumping,
  isPlayerNext,
  onSpeedChange,
  onSkipJump,
  onSkipRivals,
}: WatchPanelProps) {
  const { t } = useTranslation()

  return (
    <Panel
      className="absolute top-6 left-6 grid w-100 gap-4 p-6"
      aria-labelledby={TITLE_ID}
    >
      <h2
        id={TITLE_ID}
        className="m-0 flex items-center justify-between gap-4 text-[1.375rem]/tight font-bold"
      >
        {athlete.name}
        <Country code={athlete.country} />
      </h2>
      <SpeedSwitch speed={speed} onChange={onSpeedChange} />
      <Button className="h-12" onClick={onSkipRivals}>
        {t(isPlayerNext ? 'watch.skipToPlayer' : 'watch.skipToResults')}
      </Button>
      {isJumping && (
        <Button className="h-12" onClick={onSkipJump}>
          {t('watch.skipJump')}
        </Button>
      )}
    </Panel>
  )
}

type SpeedSwitchProps = { speed: number; onChange: (speed: number) => void }

function SpeedSwitch({ speed, onChange }: SpeedSwitchProps) {
  const { t } = useTranslation()

  return (
    <div
      role="group"
      aria-label={t('watch.speed')}
      className="grid h-12 grid-cols-3 bg-background/40"
    >
      {WATCH_SPEEDS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === speed}
          onClick={() => onChange(option)}
          className={`cursor-pointer border-0 bg-transparent text-lg font-bold text-foreground hover:bg-background/60 aria-pressed:bg-primary aria-pressed:text-primary-foreground forced-colors:aria-pressed:underline focus-visible:outline-3 focus-visible:outline-ring ${HOVER_GLOW}`}
        >
          {t('watch.times', { speed: option })}
        </button>
      ))}
    </div>
  )
}
