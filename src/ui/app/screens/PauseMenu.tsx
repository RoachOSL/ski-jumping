import { useTranslation } from 'react-i18next'
import { EndCompetition } from '@/ui/features/competition/EndCompetition.tsx'
import { Button } from '@/ui/shared/components/Button.tsx'
import type { JumpMode } from '../modes/jumpMode.ts'

type PauseMenuProps = {
  mode: JumpMode
  isCovered: boolean
  onResume: () => void
  onRestart: () => void
  onMenu: () => void
  onCompetitionEnd: () => void
}

export function PauseMenu({
  mode,
  isCovered,
  onResume,
  onRestart,
  onMenu,
  onCompetitionEnd,
}: PauseMenuProps) {
  const { t } = useTranslation()

  return (
    <>
      <Button variant="overlay" onClick={onResume}>
        {t('pause.resume')}
      </Button>
      {mode === 'competition' ? (
        <EndCompetition isCovered={isCovered} onEnd={onCompetitionEnd} />
      ) : (
        <div className="absolute top-[calc(50%+3rem)] left-1/2 grid w-120 -translate-x-1/2 grid-cols-2 gap-4 text-lg">
          <Button className="h-14" onClick={onRestart}>
            {t('pause.restart')}
          </Button>
          <Button variant="secondary" className="h-14" onClick={onMenu}>
            {t('backToMenu')}
          </Button>
        </div>
      )}
    </>
  )
}
