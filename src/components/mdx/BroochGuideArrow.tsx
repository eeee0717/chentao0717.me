import type { CSSProperties } from 'react'
import './music-lyrics-sheet.css'
import { cn } from '@/lib/utils'

export interface BroochGuideArrowProps {
  text?: string
  exiting?: boolean
  className?: string
}

function guideStrokeStyle(delay: number, dur: number): CSSProperties {
  return {
    '--guide-delay': `${delay}s`,
    '--guide-dur': `${dur}s`,
  } as CSSProperties
}

/**
 * Playful hand-drawn curved arrow and label guiding first-time visitors
 * to click the Pig King brooch. Draws via stroke-dashoffset, gently nudges
 * toward the brooch, and fades out smoothly once dismissed.
 */
export function BroochGuideArrow({
  text = '戳我🎵',
  exiting = false,
  className,
}: BroochGuideArrowProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'not-prose pointer-events-none absolute right-[calc(100%+2px)] bottom-[calc(100%-26px)] z-10 w-[84px] select-none sm:right-[calc(100%+4px)] sm:bottom-[calc(100%-28px)] sm:w-[104px]',
        exiting ? 'am-guide-exiting' : 'am-guide-wrap',
        className,
      )}
    >
      <span
        className="am-guide-label -rotate-[8deg] mb-0.5 inline-flex items-center whitespace-nowrap rounded-sm border border-border/20 bg-background/88 px-1.5 py-0.5 text-[11px] font-heading leading-none tracking-tight text-foreground shadow-[1.5px_1.5px_0_0_var(--border)] backdrop-blur-[2px] dark:border-main/35 dark:bg-secondary-background/90 dark:text-main sm:text-[12px]"
      >
        {text}
      </span>

      <svg
        viewBox="0 0 112 72"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="block h-auto w-full -mt-1.5 text-foreground [filter:drop-shadow(0_0_1.5px_rgba(255,255,255,0.92))] dark:text-main dark:[filter:drop-shadow(0_1.5px_4px_rgba(0,0,0,0.65))]"
      >
        {/* Curved loop-de-loop shaft */}
        <path
          d="M 14 22 C 36 10, 56 14, 62 28 C 66 37, 52 44, 48 34 C 44 24, 60 18, 76 28 C 88 35, 94 45, 99 55"
          pathLength={1}
          strokeWidth={3}
          className="am-guide-stroke"
          style={guideStrokeStyle(0.45, 0.78)}
        />
        {/* Arrowhead upper wing */}
        <path
          d="M 99 55 C 100 50, 101 46, 101.5 41.5"
          pathLength={1}
          strokeWidth={3}
          className="am-guide-stroke"
          style={guideStrokeStyle(1.15, 0.16)}
        />
        {/* Arrowhead lower wing */}
        <path
          d="M 99 55 C 94.5 53, 91 51, 86.5 49"
          pathLength={1}
          strokeWidth={3}
          className="am-guide-stroke"
          style={guideStrokeStyle(1.24, 0.16)}
        />
        {/* Two tiny sketchy accent ticks near the curve */}
        <path
          d="M 80 15 L 83 9"
          pathLength={1}
          strokeWidth={2.2}
          strokeOpacity={0.72}
          className="am-guide-stroke"
          style={guideStrokeStyle(1.32, 0.12)}
        />
        <path
          d="M 91 22 L 96 19"
          pathLength={1}
          strokeWidth={2.2}
          strokeOpacity={0.72}
          className="am-guide-stroke"
          style={guideStrokeStyle(1.36, 0.12)}
        />
      </svg>
    </div>
  )
}
