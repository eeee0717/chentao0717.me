import { useCallback, useEffect, useRef, useState } from 'react'
import './music-lyrics-sheet.css'
import { cn } from '@/lib/utils'

export interface MusicWhisperBubbleProps {
  lines: string[]
  durationMs?: number
  placement?: 'responsive' | 'left'
  onDismiss: () => void
  className?: string
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" className="size-3" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

/**
 * Neobrutalism comic speech bubble anchored directly beside the Pig King brooch.
 * Appears once per track per page visit (resets on page reload).
 */
export function MusicWhisperBubble({
  lines,
  durationMs,
  placement = 'responsive',
  onDismiss,
  className,
}: MusicWhisperBubbleProps) {
  const [lineIndex, setLineIndex] = useState(0)
  const [closing, setClosing] = useState(false)
  const onDismissRef = useRef(onDismiss)
  const closeTimerRef = useRef<number | null>(null)

  useEffect(() => {
    onDismissRef.current = onDismiss
  }, [onDismiss])

  const startClosing = useCallback(() => {
    if (closing)
      return
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      onDismissRef.current()
      return
    }
    setClosing(true)
    closeTimerRef.current = window.setTimeout(() => {
      onDismissRef.current()
    }, 200)
  }, [closing])

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null)
        window.clearTimeout(closeTimerRef.current)
    }
  }, [])

  const stepMs = durationMs ?? (lines.length > 1 ? 4200 : 7500)

  useEffect(() => {
    if (closing || lines.length === 0)
      return

    const timer = window.setTimeout(() => {
      if (lineIndex < lines.length - 1)
        setLineIndex(prev => prev + 1)
      else
        startClosing()
    }, stepMs)

    return () => window.clearTimeout(timer)
  }, [lineIndex, lines.length, stepMs, closing, startClosing])

  if (lines.length === 0)
    return null

  const currentText = lines[Math.min(lineIndex, lines.length - 1)]
  const hasMultiple = lines.length > 1

  function handleAdvance() {
    if (closing)
      return
    if (lineIndex < lines.length - 1)
      setLineIndex(prev => prev + 1)
    else
      startClosing()
  }

  const isAlwaysLeft = placement === 'left'

  return (
    <div
      className={cn(
        isAlwaysLeft
          ? 'not-prose absolute top-1/2 right-[calc(100%+12px)] z-10 w-[232px] -translate-y-1/2 sm:w-[280px]'
          : 'not-prose absolute right-0.5 bottom-[calc(100%+10px)] z-10 w-[216px] sm:top-1/2 sm:right-[calc(100%+14px)] sm:bottom-auto sm:w-[290px] sm:-translate-y-1/2',
        closing && 'pointer-events-none',
        className,
      )}
    >
      <div
        role="status"
        aria-live="polite"
        className={cn(
          'relative rounded-base border-2 border-border bg-secondary-background px-3 py-2 text-foreground shadow-[3px_3px_0px_0px_var(--border)]',
          isAlwaysLeft ? 'origin-right' : 'origin-bottom-right sm:origin-right',
          closing ? 'am-whisper-out' : 'am-whisper-in',
        )}
      >
        <div className="flex items-start gap-2">
          <button
            type="button"
            onClick={handleAdvance}
            aria-label={hasMultiple && lineIndex < lines.length - 1 ? '下一句' : '收起留言'}
            className="min-w-0 flex-1 cursor-pointer text-left focus-visible:outline-none"
          >
            <p
              key={lineIndex}
              className="am-whisper-line text-[12px] font-heading leading-[1.5] text-foreground/92 sm:text-[13px]"
            >
              {currentText}
            </p>
          </button>

          <button
            type="button"
            onClick={startClosing}
            aria-label="关闭留言"
            className="mt-0.5 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-base border border-border/60 bg-background text-foreground/75 transition-colors hover:bg-main hover:text-main-foreground active:scale-90"
          >
            <CloseIcon />
          </button>
        </div>

        {hasMultiple && (
          <div aria-hidden="true" className="mt-1.5 flex items-center gap-1">
            {lines.map((_, idx) => (
              <span
                key={idx}
                className={cn(
                  'h-1.5 rounded-full border border-border transition-all duration-300',
                  idx === lineIndex ? 'w-4 bg-main' : 'w-1.5 bg-background',
                )}
              />
            ))}
          </div>
        )}

        {/* Mobile tail pointing down to the Pig King crown */}
        {!isAlwaysLeft && (
          <span
            aria-hidden="true"
            className="absolute right-5 -bottom-[7px] size-3 rotate-45 border-r-2 border-b-2 border-border bg-secondary-background sm:hidden"
          />
        )}

        {/* Right-pointing tail aimed directly at the Pig King */}
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-1/2 -right-[7px] size-3 -translate-y-1/2 rotate-45 border-t-2 border-r-2 border-border bg-secondary-background',
            isAlwaysLeft ? 'block' : 'hidden sm:block',
          )}
        />
      </div>
    </div>
  )
}
