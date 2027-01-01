export function shortenFirstName(name: string): string {
  const trimmedName = name.trim()
  const firstSpace = trimmedName.indexOf(' ')

  if (firstSpace === -1) return trimmedName

  const [firstLetter = ''] = Array.from(trimmedName)

  return `${firstLetter}.${trimmedName.slice(firstSpace)}`
}
