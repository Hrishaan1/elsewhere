import { cn } from '../lib/utils'

const SIZES = {
  sm: 'h-9 w-9 text-[12px]',
  md: 'h-11 w-11 text-sm',
  lg: 'h-20 w-20 text-2xl',
}

export function Avatar({
  name,
  color,
  size = 'md',
  className,
}: {
  name: string
  color: string
  size?: keyof typeof SIZES
  className?: string
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold tracking-[-0.02em] text-cream ring-2 ring-cream/70',
        SIZES[size],
        className,
      )}
      style={{ backgroundColor: color, color: '#f5efe3' }}
      aria-hidden="true"
    >
      <span className="absolute -right-1 -top-2 h-5 w-5 rounded-full border border-cream/25" />
      <span className="absolute -bottom-2 -left-1 h-6 w-6 rounded-full border border-cream/20" />
      <span className="relative">{initials || 'M'}</span>
    </span>
  )
}
