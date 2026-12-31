import { useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import { Button } from '@/ui/shared/Button.tsx'
import { OptionSwitch } from '@/ui/shared/OptionSwitch.tsx'
import { Panel } from '@/ui/shared/Panel.tsx'
import {
  JUMPER_TITLE,
  JumperName,
  JumpTargetLine,
  type JumpTarget,
} from './NextJumper.tsx'

const TITLE_ID = 'watch-title'
const WATCH_SPEEDS = [1, 2, 4]

const SKIP_TEXTS = {
  'only-player': 'watch.skipToPlayer',
  'any-player': 'watch.skipToAnyPlayer',
  results: 'watch.skipToResults',
} as const

type WatchPanelProps = {
  athlete: Athlete
  speed: number
  isJumping: boolean
  skipsTo: keyof typeof SKIP_TEXTS
  onSpeedChange: (speed: number) => void
  onSkipJump: () => void
  onSkipRivals: () => void
} & JumpTarget

export function WatchPanel({
  athlete,
  speed,
  isJumping,
  skipsTo,
  onSpeedChange,
  onSkipJump,
  onSkipRivals,
  ...target
}: WatchPanelProps) {
  const { t } = useTranslation()

  return (
    <Panel
      className={`absolute left-1/2 grid w-120 -translate-x-1/2 gap-3 p-3 ${isJumping ? 'bottom-6' : 'bottom-56 grid-cols-[11rem_1fr]'}`}
      aria-labelledby={TITLE_ID}
    >
      <h2 id={TITLE_ID} className={isJumping ? JUMPER_TITLE : 'sr-only'}>
        <JumperName athlete={athlete} />
      </h2>
      {isJumping && <JumpTargetLine {...target} />}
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
          {t(SKIP_TEXTS[skipsTo])}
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
