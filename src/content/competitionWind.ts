import type { WindDay } from './wind.ts'

export const COMPETITION_DAY_CHANCES: Record<WindDay['id'], number> = {
  almostCalm: 15,
  light: 15,
  medium: 7.5,
  tailwind: 15,
  side: 7.5,
  changing: 40,
}
