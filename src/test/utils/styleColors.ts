import styles from '@/ui/styles.css?raw'

export function colorOf(name: string): number {
  const value = findInStyles(new RegExp(`--color-${name}: ([^;]+);`), name)
  const reference = /^var\(--color-(.+)\)$/.exec(value)?.[1]
  return reference ? colorOf(reference) : parseInt(value.replace('#', ''), 16)
}

export function backgroundNameOf(selector: string): string {
  return findInStyles(
    new RegExp(`${selector} \\{[^}]*background: var\\(--color-([^)]+)\\)`),
    selector,
  )
}

function findInStyles(pattern: RegExp, name: string): string {
  const found = pattern.exec(styles)?.[1]
  if (!found) {
    throw new Error(`No ${name} in the styles`)
  }
  return found
}
