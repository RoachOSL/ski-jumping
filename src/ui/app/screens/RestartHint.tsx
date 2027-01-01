import { useTranslation } from 'react-i18next'
import { HintPanel } from '@/ui/shared/components/HintPanel.tsx'
import { KeyCap } from '@/ui/shared/components/KeyCap.tsx'
import { RESTART_KEY } from '@/ui/shared/hooks/useGameKey.ts'

export function RestartHint() {
  const { t } = useTranslation()

  return (
    <HintPanel
      symbol={<KeyCap>{RESTART_KEY}</KeyCap>}
      className="top-6 left-6 text-xl"
    >
      {t('restartHint')}
    </HintPanel>
  )
}
