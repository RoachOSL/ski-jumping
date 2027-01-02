import { useTranslation } from 'react-i18next'

export function StartNumber({ number }: { number: number }) {
  const { t } = useTranslation()

  return (
    <svg
      viewBox="0 0 76 76"
      preserveAspectRatio="xMidYMid slice"
      className="size-full bg-title"
      role="img"
      aria-label={t('jumperBar.number', { number })}
    >
      <path className="fill-field" d="M0 0H65L51 76H0zM70 0H76L62 76H56z" />
      <text
        x="29"
        y="53.5"
        textAnchor="middle"
        className="fill-foreground text-[44px] font-extrabold tabular-nums"
      >
        {number}
      </text>
    </svg>
  )
}
