export function Tooltip({ text }: { text: string }) {
  return (
    <span
      aria-hidden="true"
      className="outlined pointer-events-none absolute bottom-[calc(100%+0.5rem)] left-1/2 z-10 -translate-x-1/2 bg-background px-3 py-1.5 text-lg/tight font-semibold whitespace-nowrap text-foreground opacity-0 group-hover/tooltip:opacity-100 group-hover/tooltip:delay-1500 tab-focus-of-parent:opacity-100 tab-focus-of-parent:delay-0"
    >
      {text}
    </span>
  )
}
