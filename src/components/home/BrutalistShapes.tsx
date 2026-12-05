import type { SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function BrutalistStar({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn('size-10 shrink-0', className)}
      {...props}
    >
      <path
        d="M32 3L38.8 21.8L58.4 16.6L44.2 32L58.4 47.4L38.8 42.2L32 61L25.2 42.2L5.6 47.4L19.8 32L5.6 16.6L25.2 21.8L32 3Z"
        fill="#FACC00"
        stroke="var(--border)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function BrutalistSparkle({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn('size-8 shrink-0', className)}
      {...props}
    >
      <path
        d="M24 2L28.8 19.2L46 24L28.8 28.8L24 46L19.2 28.8L2 24L19.2 19.2L24 2Z"
        fill="#05E17A"
        stroke="var(--border)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const BAR_WIDTHS = [3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3]

export function BrutalistBarcode({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('flex h-8 w-full items-stretch gap-[3px]', className)}
    >
      {BAR_WIDTHS.map((width, idx) => (
        <span
          key={idx}
          className="bg-foreground"
          style={{ flexGrow: width }}
        />
      ))}
    </div>
  )
}
