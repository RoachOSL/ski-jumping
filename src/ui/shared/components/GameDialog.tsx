import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { cn } from '@/ui/shared/utils/cn.ts'
import { WindowTitle } from './WindowTitle.tsx'

type GameDialogProps = {
  title: string
  isCovered: boolean
  onClose: () => void
  className?: string
  describedBy?: string
  children: ReactNode
}

export function GameDialog({
  title,
  isCovered,
  onClose,
  className,
  describedBy,
  children,
}: GameDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (isCovered) {
      dialogRef.current?.close()
    } else {
      dialogRef.current?.showModal()
    }
  }, [isCovered])

  function cancelUnlessCovered(event: SyntheticEvent) {
    const isOwnEvent = event.target === event.currentTarget
    const isShownAgain = dialogRef.current?.open === true
    if (isOwnEvent && !isCovered && !isShownAgain) {
      onClose()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={describedBy}
      onClose={cancelUnlessCovered}
      className={cn(
        'outlined m-auto overflow-clip bg-background p-0 text-foreground backdrop:bg-overlay',
        className,
      )}
    >
      <WindowTitle id={titleId}>{title}</WindowTitle>
      <div className="px-7 pt-6 pb-7 text-xl">{children}</div>
    </dialog>
  )
}
