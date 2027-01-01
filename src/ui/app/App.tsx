import { useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/ui/shared/components/Button.tsx'
import { GameView } from './GameView.tsx'
import { chooseLanguage } from '@/ui/i18n/i18n.ts'
import { useTabFocusMark } from '@/ui/shared/hooks/useTabFocusMark.ts'
import { Notice } from './screens/Notice.tsx'

const largeScreen = window.matchMedia(
  '(min-width: 1280px) and (min-height: 720px)',
)

function subscribeToScreen(onChange: () => void) {
  largeScreen.addEventListener('change', onChange)
  return () => largeScreen.removeEventListener('change', onChange)
}

export function App() {
  const { t, i18n } = useTranslation()
  useTabFocusMark()
  const isLargeScreen = useSyncExternalStore(
    subscribeToScreen,
    () => largeScreen.matches,
  )
  const [hasOpenedGame, setHasOpenedGame] = useState(isLargeScreen)
  if (isLargeScreen && !hasOpenedGame) {
    setHasOpenedGame(true)
  }

  return (
    <main>
      <h1 className="sr-only">{t('title')}</h1>
      {hasOpenedGame && <GameView isCovered={!isLargeScreen} />}
      {!isLargeScreen && (
        <Notice
          title={t('smallScreen.title')}
          description={t('smallScreen.description')}
        />
      )}
      <Button
        variant="secondary"
        className="absolute top-6 right-6 h-12 w-14.75 text-lg"
        aria-label={t('switchLanguage')}
        onClick={() =>
          void chooseLanguage(i18n.language === 'pl' ? 'en' : 'pl')
        }
      >
        {t('otherLanguage')}
      </Button>
    </main>
  )
}
