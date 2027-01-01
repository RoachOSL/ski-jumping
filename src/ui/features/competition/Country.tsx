import type { CountryCode } from '@/content/competition.ts'
import { FlagIcon, type FlagSize } from './FlagIcon.tsx'

type CountryProps = { code: CountryCode; size?: FlagSize }

export function Country({ code, size = 'normal' }: CountryProps) {
  return (
    <span className="inline-flex items-center gap-2.5 align-middle">
      <FlagIcon code={code} size={size} />
      <span aria-hidden="true">{code}</span>
    </span>
  )
}
