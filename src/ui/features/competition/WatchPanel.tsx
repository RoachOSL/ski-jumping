import { useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import { Button } from '@/ui/shared/Button.tsx'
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
  onSpeedChange: (speed: number) => void
  onSkipJump: () => void
  onSkipRivals: () => void
}

export function WatchPanel({
  athlete,
  speed,
  isJumping,
  isPlayerStillToJump,
  onSpeedChange,
  onSkipJump,
  onSkipRivals,
}: WatchPanelProps) {
  const { t } = useTranslation()

  return (
    <Panel
      className={`absolute left-1/2 grid w-104 -translate-x-1/2 gap-3 p-3 ${isJumping ? 'bottom-6' : 'bottom-56 grid-cols-[8rem_1fr]'}`}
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
      <OptionSwitch
        label={t('watch.speed')}
        options={WATCH_SPEEDS}
        value={speed}
        textOf={(option) => t('watch.times', { speed: option })}
        onChange={onSpeedChange}
        className="grid h-11 grid-cols-3 bg-background/40"
      />
      <div className="flex gap-3">
        <Button className="h-11 flex-auto" onClick={onSkipRivals}>
          {t(
            isPlayerStillToJump ? 'watch.skipToPlayer' : 'watch.skipToResults',
          )}
        </Button>
        {isJumping && (
          <Button className="h-11 flex-auto" onClick={onSkipJump}>
            {t('watch.skipJump')}
          </Button>
        )}
      </div>
    </Panel>
  )
}
