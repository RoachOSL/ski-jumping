import { useEffect, useEffectEvent } from 'react'

export const RESTART_KEY = 'R'

export function useRestartKey(isActive: boolean, onRestart: () => void): void {
  const restart = useEffectEvent(() => {
    onRestart()
  })

  useEffect(() => {
    if (!isActive) {
      return
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.repeat ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.key.toUpperCase() !== RESTART_KEY
      ) {
        return
      }
      restart()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isActive])
}
