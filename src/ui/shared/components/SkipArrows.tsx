const PATHS = {
  1: { viewBox: '0 0 14 24', path: 'M2 2l10 10L2 22' },
  2: { viewBox: '0 0 24 24', path: 'M2 2l10 10L2 22M12 2l10 10-10 10' },
}

export function SkipArrows({ count }: { count: keyof typeof PATHS }) {
  const { viewBox, path } = PATHS[count]
  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      className="inline-block h-[1.15em] fill-none stroke-current stroke-[3.4] align-middle transition-transform duration-150 group-hover/tooltip:translate-x-0.75 motion-reduce:transition-none"
    >
      <path d={path} />
    </svg>
  )
}
