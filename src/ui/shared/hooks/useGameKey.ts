import { useEffect, useEffectEvent } from 'react'

export const RESTART_KEY = 'R'
export const NEXT_KEY = 'Enter'
export const PAUSE_KEY = 'Escape'

type GameKey = typeof RESTART_KEY | typeof NEXT_KEY | typeof PAUSE_KEY

export function useGameKey(
  key: GameKey,
  isActive: boolean,
  onPress: () => void,
): void {
  const press = useEffectEvent(() => {
    onPress()
  })

  useEffect(() => {
    if (!isActive) {
      return
    }
    function handleKeyDown(event: KeyboardEvent) {
      const isShortcut = event.ctrlKey || event.altKey || event.metaKey
      const isOtherKey = event.key.toUpperCase() !== key.toUpperCase()
      if (event.repeat || isShortcut || isOtherKey || pressesButton(event)) {
        return
      }
      event.preventDefault()
      press()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [key, isActive])
}

function pressesButton(event: KeyboardEvent): boolean {
  return event.key === NEXT_KEY && event.target instanceof HTMLButtonElement
}
