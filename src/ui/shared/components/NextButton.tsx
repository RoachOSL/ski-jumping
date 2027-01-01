import { useEffect, useRef, type ComponentProps } from 'react'
import { Button } from '@/ui/shared/components/Button.tsx'
import { KeyCap } from '@/ui/shared/components/KeyCap.tsx'
import { NEXT_KEY } from '@/ui/shared/hooks/useGameKey.ts'
import { ignoreHeldKey } from '@/ui/shared/utils/ignoreHeldKey.ts'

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
      <KeyCap aria-hidden="true">{NEXT_KEY}</KeyCap>
    </Button>
  )
}
