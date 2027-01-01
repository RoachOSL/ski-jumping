import { useTranslation } from 'react-i18next'
import { EndCompetition } from '@/ui/features/competition/EndCompetition.tsx'
import { Button } from '@/ui/shared/components/Button.tsx'
import { GameDialog } from '@/ui/shared/components/GameDialog.tsx'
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
    <GameDialog
      title={t('pause.title')}
      isCovered={isCovered}
      onClose={onResume}
      className="w-100"
    >
      <div className="grid gap-3">
        <Button className="h-15 text-2xl" onClick={onResume}>
          {t('pause.resume')}
        </Button>
        {mode === 'competition' ? (
          <EndCompetition
            variant="secondary"
            isCovered={isCovered}
            onEnd={onCompetitionEnd}
          />
        ) : (
          <>
            <Button variant="secondary" className="h-12" onClick={onRestart}>
              {t('pause.restart')}
            </Button>
            <Button variant="secondary" className="h-12" onClick={onMenu}>
              {t('backToMenu')}
            </Button>
          </>
        )}
      </div>
    </GameDialog>
  )
}
