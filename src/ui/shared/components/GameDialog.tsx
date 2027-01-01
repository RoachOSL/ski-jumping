import {
  useId,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { cn } from '@/ui/shared/utils/cn.ts'
import { WindowTitle } from './WindowTitle.tsx'

type GameDialogProps = {
  title: string
  isCovered: boolean
  onClose: (() => void) | null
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

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (isCovered || !dialog) {
      return
    }
    dialog.showModal()
    return () => dialog.close()
  }, [isCovered])

  function keepOpenWithoutClosing(event: SyntheticEvent) {
    const isOwnEvent = event.target === event.currentTarget
    if (isOwnEvent && !onClose) {
      event.preventDefault()
    }
  }

  function closeUnlessCovered(event: SyntheticEvent) {
    const dialog = dialogRef.current
    const isOwnEvent = event.target === event.currentTarget
    if (!dialog || !isOwnEvent || isCovered || dialog.open) {
      return
    }
    if (onClose) {
      onClose()
    } else {
      dialog.showModal()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={describedBy}
      onCancel={keepOpenWithoutClosing}
      onClose={closeUnlessCovered}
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
