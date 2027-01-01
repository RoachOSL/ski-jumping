import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/ui/shared/components/Button.tsx'

const TITLE_ID = 'end-competition-title'
const DESCRIPTION_ID = 'end-competition-description'

type EndCompetitionProps = { isCovered: boolean; onEnd: () => void }

export function EndCompetition({ isCovered, onEnd }: EndCompetitionProps) {
  const { t } = useTranslation()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (isCovered) {
      dialogRef.current?.close()
    }
  }, [isCovered])

  return (
    <>
      <Button
        variant="secondary"
        className="absolute right-6 bottom-6 h-12"
        onClick={() => dialogRef.current?.showModal()}
      >
        {t('endCompetition.open')}
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby={TITLE_ID}
        aria-describedby={DESCRIPTION_ID}
        className="m-auto w-120 border-0 bg-background p-8 text-foreground backdrop:bg-overlay"
      >
        <h2 id={TITLE_ID} className="m-0 text-2xl font-extrabold">
          {t('endCompetition.title')}
        </h2>
        <p id={DESCRIPTION_ID} className="mt-3 mb-8 text-lg">
          {t('endCompetition.description')}
        </p>
        <div className="grid grid-cols-2 gap-4">
          <Button className="h-12" onClick={() => dialogRef.current?.close()}>
            {t('endCompetition.cancel')}
          </Button>
          <Button variant="secondary" className="h-12" onClick={onEnd}>
            {t('endCompetition.confirm')}
          </Button>
        </div>
      </dialog>
    </>
  )
}
