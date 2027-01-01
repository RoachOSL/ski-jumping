import { useEffect, useId, useRef, type ReactNode } from 'react'
import { cn } from '@/ui/shared/utils/cn.ts'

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

  function cancelUnlessCovered() {
    const isShownAgain = dialogRef.current?.open === true
    if (!isCovered && !isShownAgain) {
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
      <h2
        id={titleId}
        className="m-0 flex h-17 items-center border-b border-border bg-title px-7 text-[1.75rem]/tight font-extrabold"
      >
        {title}
      </h2>
      <div className="px-7 pt-6 pb-7">{children}</div>
    </dialog>
  )
}
