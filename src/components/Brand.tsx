import { cn } from '../lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-9 w-9', className)}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="19" fill="var(--color-forest)" />
      <path
        d="M11 27V17.5C11 12.8 15 9 20 9C25 9 29 12.8 29 17.5V27"
        stroke="var(--color-cream)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M7.5 27H32.5" stroke="#f7f2e8" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M16 27C16 22.8 17.8 19.5 20 19.5C22.2 19.5 24 22.8 24 27"
        stroke="#9db39a"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="20" cy="14.2" r="2.2"         fill="var(--color-terracotta)" />
      <path
        d="M6.2 15.2C5 20 6 25 9.5 28.5"
        stroke="var(--color-cream)"
        strokeOpacity="0.38"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeDasharray="1.5 4"
      />
    </svg>
  )
}

export function Wordmark({
  className,
  size = 'default',
}: {
  className?: string
  size?: 'default' | 'large'
}) {
  return (
    <span
      className={cn(
        'font-display leading-none tracking-[-0.045em] text-forest',
        size === 'large' ? 'text-[44px]' : 'text-[28px]',
        className,
      )}
    >
      Elsewhere
    </span>
  )
}

export function BrandLockup({ large = false }: { large?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark className={large ? 'h-11 w-11' : 'h-8 w-8'} />
      <Wordmark size={large ? 'large' : 'default'} />
    </div>
  )
}
