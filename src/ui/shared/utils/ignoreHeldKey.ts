import type { KeyboardEvent } from 'react'

export function ignoreHeldKey(event: KeyboardEvent): void {
  if (event.repeat) {
    event.preventDefault()
  }
}
