import { useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import { Button } from '@/ui/shared/components/Button.tsx'
import { Tooltip } from '@/ui/shared/components/Tooltip.tsx'
import { FlagIcon } from '../FlagIcon.tsx'

type ChangeJumperButtonProps = { athlete: Athlete; onClick: () => void }

export function ChangeJumperButton({
  athlete,
  onClick,
}: ChangeJumperButtonProps) {
  const { t } = useTranslation()
  return (
    <Button
      variant="corner"
      className="group/tooltip flex items-center gap-2.5"
      aria-label={t('ownJumper.changeNamed', { name: athlete.name })}
      onClick={onClick}
    >
      <FlagIcon code={athlete.country} size="small" />
      <span className="max-w-67.5 truncate">{athlete.name}</span>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-4.5 fill-none stroke-current stroke-2"
      >
        <path d="M3 21l1.5-6L16 3.5l4.5 4.5L9 19.5z" />
      </svg>
      <Tooltip text={t('ownJumper.change')} />
    </Button>
  )
}
