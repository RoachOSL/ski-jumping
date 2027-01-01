import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/ui/shared/components/Button.tsx'
import { GameDialog } from '@/ui/shared/components/GameDialog.tsx'

type EndCompetitionProps = {
  variant: 'corner' | 'secondary'
  isCovered: boolean
  onEnd: () => void
}

export function EndCompetition({
  variant,
  isCovered,
  onEnd,
}: EndCompetitionProps) {
  const { t } = useTranslation()
  const [isAsking, setIsAsking] = useState(false)
  const descriptionId = useId()
  const keepRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (isAsking && !isCovered) {
      keepRef.current?.focus()
    }
  }, [isAsking, isCovered])

  function keepJumping() {
    setIsAsking(false)
  }

  return (
    <>
      <Button
        variant={variant}
        className={variant === 'secondary' ? 'h-12' : undefined}
        onClick={() => setIsAsking(true)}
      >
        {t('endCompetition.open')}
      </Button>
      {isAsking && (
        <GameDialog
          title={t('endCompetition.title')}
          isCovered={isCovered}
          onClose={keepJumping}
          describedBy={descriptionId}
          className="w-120"
        >
          <p id={descriptionId} className="m-0 mb-6 text-[1.375rem]/normal">
            {t('endCompetition.description')}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" className="h-12" onClick={onEnd}>
              {t('endCompetition.confirm')}
            </Button>
            <Button ref={keepRef} className="h-12" onClick={keepJumping}>
              {t('endCompetition.cancel')}
            </Button>
          </div>
        </GameDialog>
      )}
    </>
  )
}
