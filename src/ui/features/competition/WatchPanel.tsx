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
      <OptionSwitch
        label={t('watch.speed')}
        options={WATCH_SPEEDS}
        value={speed}
        textOf={(option) => t('watch.times', { speed: option })}
        onChange={onSpeedChange}
        className="grid h-12 grid-cols-3 bg-background/40"
      />
      <Button className="h-12" onClick={onSkipRivals}>
        {t(isPlayerStillToJump ? 'watch.skipToPlayer' : 'watch.skipToResults')}
      </Button>
      {isJumping && (
        <Button className="h-12" onClick={onSkipJump}>
          {t('watch.skipJump')}
        </Button>
      )}
    </Panel>
  )
}
