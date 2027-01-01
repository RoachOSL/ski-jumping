import { useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import { cn } from '@/ui/shared/utils/cn.ts'
import { Button } from '@/ui/shared/components/Button.tsx'
import { OptionSwitch } from '@/ui/shared/components/OptionSwitch.tsx'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { JumperCard, type JumpTarget } from './NextJumper.tsx'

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
      className={cn(
        'absolute left-1/2 w-168 -translate-x-1/2',
        isJumping ? 'bottom-6' : 'bottom-56',
      )}
      aria-labelledby={TITLE_ID}
    >
      {isJumping ? (
        <JumperCard athlete={athlete} {...target} titleId={TITLE_ID} />
      ) : (
        <h2 id={TITLE_ID} className="sr-only">
          {athlete.name}
        </h2>
      )}
      <div className="flex gap-3 p-3">
        <OptionSwitch
          label={t('watch.speed')}
          options={WATCH_SPEEDS}
          value={speed}
          textOf={(option) => t('watch.times', { speed: option })}
          onChange={onSpeedChange}
          className="grid h-11 w-48 shrink-0 grid-cols-3 bg-background/40"
        />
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
