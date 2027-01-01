import { useTranslation } from 'react-i18next'

export function NumberPlate({ number }: { number: number }) {
  const { t } = useTranslation()

  return (
    <svg
      viewBox="0 0 76 76"
      className="h-full bg-field"
      role="img"
      aria-label={t('jumperBar.number', { number })}
    >
      <path className="fill-primary" d="M0 0H76V11H0z" />
      <text
        x="37"
        y="63.1"
        textAnchor="middle"
        className="fill-foreground text-[56px] font-extrabold italic tabular-nums"
      >
        {number}
      </text>
    </svg>
  )
}
