import type { Jumper } from '@/content/competition.ts'

export function shortenFirstName({
  firstName,
  lastName,
}: Pick<Jumper, 'firstName' | 'lastName'>): string {
  const [firstLetter = ''] = Array.from(firstName)
  return `${firstLetter}. ${lastName}`
}
