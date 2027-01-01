import {
  useEffect,
  useRef,
  type ComponentProps,
  type KeyboardEvent,
} from 'react'
import { Button } from '@/ui/shared/components/Button.tsx'
import { NEXT_KEY } from '@/ui/shared/hooks/useGameKey.ts'

type NextButtonProps = Pick<
  ComponentProps<'button'>,
  'children' | 'className' | 'onClick'
>

export function NextButton({ children, ...props }: NextButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    buttonRef.current?.focus()
  }, [])

  return (
    <Button {...props} ref={buttonRef} onKeyDown={ignoreHeldKey}>
      {children}
      <kbd
        aria-hidden="true"
        className="border-2 px-3 py-0.5 text-base/tight font-semibold [font-family:inherit]"
      >
        {NEXT_KEY}
      </kbd>
    </Button>
  )
}

function ignoreHeldKey(event: KeyboardEvent) {
  if (event.repeat) {
    event.preventDefault()
  }
}
