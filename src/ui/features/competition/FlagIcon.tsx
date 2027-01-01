import { useTranslation } from 'react-i18next'
import type { CountryCode } from '@/content/competition.ts'
import { cn } from '@/ui/shared/utils/cn.ts'
import { Flag } from './Flag.tsx'

const FLAG_SIZES = {
  normal: 'h-5.5 w-8.25',
  large: 'h-7.5 w-11.25',
  small: 'h-5 w-7.5',
}

export type FlagSize = keyof typeof FLAG_SIZES

type FlagIconProps = { code: CountryCode; size?: FlagSize }

export function FlagIcon({ code, size = 'normal' }: FlagIconProps) {
  const { t } = useTranslation()
  return (
    <svg
      viewBox="0 0 30 20"
      className={cn(
        'shrink-0 outline-1 outline-foreground/25',
        FLAG_SIZES[size],
      )}
      role="img"
      aria-label={t(`country.${code}`)}
    >
      <Flag country={code} />
    </svg>
  )
}
