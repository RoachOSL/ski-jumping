import { useTranslation } from 'react-i18next'
import { Button } from '@/ui/shared/components/Button.tsx'
import { cn } from '@/ui/shared/utils/cn.ts'
import { chooseLanguage } from './i18n.ts'

export function LanguageButton({ className }: { className: string }) {
  const { t, i18n } = useTranslation()

  return (
    <Button
      variant="secondary"
      className={cn('absolute w-14.75 text-lg', className)}
      aria-label={t('switchLanguage')}
      onClick={() => void chooseLanguage(i18n.language === 'pl' ? 'en' : 'pl')}
    >
      {t('otherLanguage')}
    </Button>
  )
}
