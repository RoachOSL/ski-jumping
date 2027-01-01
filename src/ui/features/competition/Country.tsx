import { useTranslation } from 'react-i18next'
import type { CountryCode } from '@/content/competition.ts'
import { cn } from '@/ui/shared/utils/cn.ts'
import { Flag } from './Flag.tsx'

const FLAG_SIZES = {
  normal: 'h-5.5 w-8.25',
  large: 'h-7.5 w-11.25',
}

type CountryProps = { code: CountryCode; size?: keyof typeof FLAG_SIZES }

export function Country({ code, size = 'normal' }: CountryProps) {
  const { t } = useTranslation()
  return (
    <span className="inline-flex items-center gap-2.5 align-middle">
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
      <span aria-hidden="true">{code}</span>
    </span>
  )
}
