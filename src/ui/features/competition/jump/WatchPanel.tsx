import { useTranslation } from 'react-i18next'
import { cn } from '@/ui/shared/utils/cn.ts'
import { ignoreHeldKey } from '@/ui/shared/utils/ignoreHeldKey.ts'
import { Button } from '@/ui/shared/components/Button.tsx'
import { ButtonGroup } from '@/ui/shared/components/ButtonGroup.tsx'
import { OptionSwitch } from '@/ui/shared/components/OptionSwitch.tsx'
import { SkipArrows } from '@/ui/shared/components/SkipArrows.tsx'
import { Tooltip } from '@/ui/shared/components/Tooltip.tsx'
import { JumperBar, type JumperBarProps } from './JumperBar.tsx'

const NORMAL_SPEED = 1
const WATCH_SPEEDS = [NORMAL_SPEED, 2, 4]

const SKIP_TEXTS = {
  'only-player': 'watch.skipToPlayer',
  'any-player': 'watch.skipToAnyPlayer',
  results: 'watch.skipToResults',
} as const

type WatchPanelProps = {
  speed: number
  isJumping: boolean
  skipsTo: keyof typeof SKIP_TEXTS
  onSpeedChange: (speed: number) => void
  onSkipJump: () => void
  onSkipRivals: () => void
} & JumperBarProps

export function WatchPanel({
  speed,
  isJumping,
  skipsTo,
  onSpeedChange,
  onSkipJump,
  onSkipRivals,
  ...jumper
}: WatchPanelProps) {
  const { t } = useTranslation()

  return (
    <>
      {isJumping && <JumperBar {...jumper} />}
      <div
        className={cn(
          'pointer-events-none absolute flex h-10 justify-between *:pointer-events-auto',
          isJumping
            ? 'bottom-26 left-1/2 w-200 -translate-x-1/2'
            : 'bottom-52 left-1/2 w-225 -translate-x-127',
        )}
      >
        <OptionSwitch
          label={t('watch.speed')}
          options={WATCH_SPEEDS}
          value={speed}
          textOf={(option) => t('watch.times', { speed: option })}
          tooltipOf={(option) =>
            option === NORMAL_SPEED
              ? t('watch.normalSpeed')
              : t('watch.timesFaster', { speed: option })
          }
          onChange={onSpeedChange}
          className="w-39"
        />
        <ButtonGroup className={isJumping ? 'w-30' : 'w-15'}>
          {isJumping && (
            <SkipButton
              text={t('watch.skipJump')}
              arrowCount={1}
              onClick={onSkipJump}
            />
          )}
          <SkipButton
            text={t(SKIP_TEXTS[skipsTo])}
            arrowCount={2}
            onClick={onSkipRivals}
          />
        </ButtonGroup>
      </div>
    </>
  )
}

type SkipButtonProps = {
  text: string
  arrowCount: 1 | 2
  onClick: () => void
}

function SkipButton({ text, arrowCount, onClick }: SkipButtonProps) {
  return (
    <Button
      variant="joined"
      aria-label={text}
      onClick={onClick}
      onKeyDown={ignoreHeldKey}
    >
      <SkipArrows count={arrowCount} />
      <Tooltip text={text} />
    </Button>
  )
}
