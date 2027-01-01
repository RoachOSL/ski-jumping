import { useEffect, useState } from 'react'

export const TABLE_KEY = 'Tab'

export function useHeldKey(key: string, isActive: boolean): boolean {
  const [isHeld, setIsHeld] = useState(false)

  useEffect(() => {
    if (!isActive) {
      return
    }
    let isDown = false
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== key || isDialogOpen()) {
        return
      }
      const isShortcut =
        event.ctrlKey || event.altKey || event.metaKey || event.shiftKey
      if (isShortcut) {
        return
      }
      event.preventDefault()
      isDown = true
      setIsHeld(true)
    }
    function handleKeyUp(event: KeyboardEvent) {
      if (event.key === key) {
        release()
      }
    }
    function release() {
      isDown = false
      setIsHeld(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', release)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', release)
      setIsHeld(false)
      if (isDown) {
        ignoreUntilReleased(key)
      }
    }
  }, [key, isActive])

  return isActive && isHeld
}

function isDialogOpen(): boolean {
  return document.querySelector('dialog:modal') !== null
}

function ignoreUntilReleased(key: string): void {
  const listeners = new AbortController()
  const { signal } = listeners
  function stopWhenReleased(event: KeyboardEvent) {
    if (event.key === key) {
      listeners.abort()
    }
  }
  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === key) {
        event.preventDefault()
      }
    },
    { signal },
  )
  window.addEventListener('keyup', stopWhenReleased, { signal })
  window.addEventListener('blur', () => listeners.abort(), { signal })
}
