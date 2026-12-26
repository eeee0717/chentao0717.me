import type { CSSProperties, TouchEvent } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './music-lyrics-sheet.css'
import type { AutoMixVisualState, MusicTrack } from './MusicPlayer'
import type { LyricLine, LyricWord } from '@/lib/lrc'
import { findActiveLyricIndex, formatTime, getInterludeState } from '@/lib/lrc'
import { cn } from '@/lib/utils'

export interface MusicLyricsSheetProps {
  open: boolean
  onClose: () => void
  track: MusicTrack
  hasMultiple: boolean
  isPlaying: boolean
  currentTime: number
  duration: number
  lines: LyricLine[]
  loading: boolean
  mixVisual?: AutoMixVisualState | null
  usePortal?: boolean
  onTogglePlay: () => void
  onPrev: () => void
  onNext: () => void
  onSeek: (seconds: number, autoPlay?: boolean) => void
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-8 translate-x-[1.5px]" aria-hidden="true">
      <path d="M6.5 4.88c0-1.08 1.18-1.74 2.11-1.18l11.2 6.72c.9.54.9 1.84 0 2.38l-11.2 6.72c-.93.56-2.11-.1-2.11-1.18V4.88Z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-8" aria-hidden="true">
      <rect x="6" y="4.5" width="4.25" height="15" rx="1.4" />
      <rect x="13.75" y="4.5" width="4.25" height="15" rx="1.4" />
    </svg>
  )
}

function PrevIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-7 rotate-180" aria-hidden="true">
      <path d="M3.2 6.18c0-.99 1.07-1.6 1.92-1.1l6.65 3.92V6.18c0-.99 1.07-1.6 1.92-1.1l8.6 5.07a1.28 1.28 0 0 1 0 2.2l-8.6 5.07c-.85.5-1.92-.11-1.92-1.1v-2.82l-6.65 3.92c-.85.5-1.92-.11-1.92-1.1V6.18Z" />
    </svg>
  )
}

function NextIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-7" aria-hidden="true">
      <path d="M3.2 6.18c0-.99 1.07-1.6 1.92-1.1l6.65 3.92V6.18c0-.99 1.07-1.6 1.92-1.1l8.6 5.07a1.28 1.28 0 0 1 0 2.2l-8.6 5.07c-.85.5-1.92-.11-1.92-1.1v-2.82l-6.65 3.92c-.85.5-1.92-.11-1.92-1.1V6.18Z" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="size-4" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

function NoteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-5 opacity-70" aria-hidden="true">
      <path d="M19 3.5v11.75a3.75 3.75 0 1 1-1.8-3.2V7.22l-8.4 1.68v8.35a3.75 3.75 0 1 1-1.8-3.2V7.26c0-.87.61-1.61 1.46-1.78l8.8-1.76A1.5 1.5 0 0 1 19 3.5Z" />
    </svg>
  )
}

function WordTimedLine({
  words,
  isActive,
  currentTime,
}: {
  words: LyricWord[]
  isActive: boolean
  currentTime: number
}) {
  return (
    <span className="block">
      {words.map((word, idx) => {
        const coreText = word.text.trimEnd()
        const trailingSpace = word.text.slice(coreText.length)

        let wordStyle: CSSProperties | undefined
        if (isActive) {
          const duration = Math.max(0.06, word.end - word.start)
          const p = Math.min(1, Math.max(0, (currentTime - word.start) / duration))
          const feather = coreText.length <= 1 ? 34 : coreText.length <= 3 ? 24 : 16
          const litEnd = p * (100 + feather) - feather
          const fadeEnd = p * (100 + feather)

          const lift = p > 0 ? 1 - (1 - p) ** 2.2 : 0
          let yEm = -0.08 * lift
          let scale = 1
          let glowAlpha = 0.18 * lift
          let glowPx = 10

          if (duration >= 0.75 && p > 0 && p < 1) {
            const emphasis = Math.sin(Math.PI * p)
            scale = 1 + 0.045 * emphasis
            yEm -= 0.045 * emphasis
            glowAlpha += 0.36 * emphasis
            glowPx = 10 + 6 * emphasis
          }

          const transform = scale !== 1
            ? `translate3d(0, ${yEm.toFixed(3)}em, 0) scale(${scale.toFixed(3)})`
            : `translate3d(0, ${yEm.toFixed(3)}em, 0)`

          wordStyle = {
            backgroundImage: `linear-gradient(90deg, rgba(255, 255, 255, 0.98) ${litEnd.toFixed(1)}%, rgba(255, 255, 255, 0.36) ${fadeEnd.toFixed(1)}%)`,
            transform,
            filter: glowAlpha > 0.01
              ? `drop-shadow(0 0 ${glowPx.toFixed(1)}px rgba(255, 255, 255, ${glowAlpha.toFixed(3)}))`
              : 'none',
          }
        }

        return (
          <span key={`${word.start}-${idx}`}>
            <span
              className={cn('am-word', isActive && 'am-word-active')}
              style={wordStyle}
            >
              {coreText}
            </span>
            {trailingSpace}
          </span>
        )
      })}
    </span>
  )
}

function InterludeDots({ progress }: { progress: number }) {
  const dotOpacities = [0, 1, 2].map((i) => {
    const threshold = i / 3
    const local = Math.min(1, Math.max(0, (progress - threshold) / (1 / 3)))
    return 0.24 + local * 0.72
  })

  return (
    <div
      aria-label="间奏"
      className="flex items-center gap-2.5 px-3 py-3 -mx-3"
    >
      {dotOpacities.map((opacity, i) => (
        <span
          key={i}
          className="am-interlude-dot size-2.5 rounded-full bg-white"
          style={{
            opacity,
            animationDelay: `${i * 0.22}s`,
          }}
        />
      ))}
    </div>
  )
}

/**
 * Full-screen Apple Music-style bottom sheet / floating glass card featuring a
 * blurred album-cover ambient backdrop, depth-blurred synced LRC lyrics, and
 * scrubbable playback controls.
 */
export function MusicLyricsSheet({
  open,
  onClose,
  track,
  hasMultiple,
  isPlaying,
  currentTime,
  duration,
  lines,
  loading,
  mixVisual,
  usePortal = true,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
}: MusicLyricsSheetProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const lineRefs = useRef<Array<HTMLButtonElement | null>>([])
  const userScrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dragStartYRef = useRef<number | null>(null)
  const wasOpenRef = useRef(false)

  const [rendered, setRendered] = useState(open)
  const [closing, setClosing] = useState(false)
  const [exitStartY, setExitStartY] = useState(0)
  const [isUserScrolling, setIsUserScrolling] = useState(false)
  const [seekingTime, setSeekingTime] = useState<number | null>(null)
  const [dragOffsetY, setDragOffsetY] = useState(0)

  useEffect(() => {
    if (open) {
      setRendered(true)
      setClosing(false)
      setExitStartY(0)
      return
    }

    if (!rendered)
      return

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setRendered(false)
      setClosing(false)
      setExitStartY(0)
      return
    }

    setClosing(true)
    const timer = window.setTimeout(() => {
      setRendered(false)
      setClosing(false)
      setExitStartY(0)
    }, 280)

    return () => window.clearTimeout(timer)
  }, [open, rendered])

  const activeIndex = useMemo(
    () => findActiveLyricIndex(lines, currentTime),
    [lines, currentTime],
  )
  const interlude = useMemo(
    () => getInterludeState(lines, activeIndex, currentTime),
    [lines, activeIndex, currentTime],
  )
  const hasVisibleLines = useMemo(
    () => lines.some(line => line.text !== ''),
    [lines],
  )

  // Map raw line index -> dense visual index among non-empty lyric rows.
  const visualOrderMap = useMemo(() => {
    const map = new Map<number, number>()
    let order = 0
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].text !== '')
        map.set(i, order++)
    }
    return map
  }, [lines])

  const activeVisualOrder = useMemo(() => {
    if (activeIndex >= 0 && visualOrderMap.has(activeIndex))
      return visualOrderMap.get(activeIndex)!
    if (interlude.active && visualOrderMap.has(interlude.beforeIndex))
      return visualOrderMap.get(interlude.beforeIndex)!
    return 0
  }, [activeIndex, interlude.active, interlude.beforeIndex, visualOrderMap])

  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false
      setIsUserScrolling(false)
      setSeekingTime(null)
      setDragOffsetY(0)
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape')
        onClose()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  useEffect(() => {
    return () => {
      if (userScrollTimerRef.current)
        clearTimeout(userScrollTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!open || isUserScrolling)
      return

    const container = scrollRef.current
    if (!container)
      return

    const targetIdx = activeIndex >= 0 && lines[activeIndex]?.text !== ''
      ? activeIndex
      : interlude.beforeIndex
    const targetEl = targetIdx >= 0 ? lineRefs.current[targetIdx] : null

    if (!targetEl) {
      if (!wasOpenRef.current) {
        container.scrollTop = 0
        wasOpenRef.current = true
      }
      return
    }

    const offsetTop = targetEl.offsetTop
    const desiredTop = Math.max(0, offsetTop - container.clientHeight * 0.34)
    container.scrollTo({
      top: desiredTop,
      behavior: wasOpenRef.current ? 'smooth' : 'auto',
    })
    wasOpenRef.current = true
  }, [open, activeIndex, interlude.beforeIndex, isUserScrolling, lines, track.src])

  function handleUserBrowse() {
    setIsUserScrolling(true)
    if (userScrollTimerRef.current)
      clearTimeout(userScrollTimerRef.current)
    userScrollTimerRef.current = setTimeout(() => {
      setIsUserScrolling(false)
    }, 3200)
  }

  function handleHeaderTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1)
      return
    dragStartYRef.current = event.touches[0].clientY
  }

  function handleHeaderTouchMove(event: TouchEvent<HTMLDivElement>) {
    if (dragStartYRef.current === null || event.touches.length !== 1)
      return
    const dy = event.touches[0].clientY - dragStartYRef.current
    setDragOffsetY(dy > 0 ? dy : 0)
  }

  function handleHeaderTouchEnd() {
    if (dragOffsetY > 90) {
      setExitStartY(dragOffsetY)
      onClose()
    }
    dragStartYRef.current = null
    setDragOffsetY(0)
  }

  function commitSeek() {
    if (seekingTime === null)
      return
    onSeek(seekingTime, false)
    setSeekingTime(null)
  }

  if (!rendered)
    return null

  const effectiveTime = seekingTime ?? currentTime
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0
  const progressPct = safeDuration > 0
    ? Math.min(100, Math.max(0, (effectiveTime / safeDuration) * 100))
    : 0
  const remaining = Math.max(0, safeDuration - effectiveTime)
  const isMixing = Boolean(mixVisual?.active)
  const mixP = mixVisual?.progress ?? 0
  const canDissolveCovers = Boolean(isMixing && mixVisual?.fromCover && mixVisual?.toCover)

  const sheetNode = (
    <div
      className={cn(
        'not-prose fixed inset-0 z-50 flex items-end justify-center p-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] sm:items-center sm:p-5',
        closing && 'pointer-events-none',
      )}
      role="presentation"
    >
      {/* Dimmed click-outside backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'absolute inset-0 touch-none overscroll-none bg-black/58 backdrop-blur-sm',
          closing ? 'am-backdrop-closing' : 'am-backdrop',
        )}
      />

      {/* Apple Music sheet / floating glass panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${track.title} 歌词`}
        className={cn(
          'relative flex h-[56dvh] w-full flex-col overflow-hidden rounded-[28px] border border-white/15 bg-[#0d0f14] text-white shadow-[0_24px_80px_rgba(0,0,0,0.65)] sm:h-[55vh] sm:w-[min(92vw,500px)] sm:rounded-[32px]',
          closing ? 'am-sheet-panel-closing' : 'am-sheet-panel',
        )}
        style={
          closing
            ? ({ '--am-exit-from': `${exitStartY}px` } as CSSProperties)
            : (dragOffsetY > 0 ? { transform: `translate3d(0, ${dragOffsetY}px, 0)`, animation: 'none' } : undefined)
        }
      >
        {/* Fluid blurred album-cover ambient backdrop (cross-dissolves during AutoMix) */}
        {canDissolveCovers
          ? (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <img
                src={mixVisual!.fromCover}
                alt=""
                draggable={false}
                className="am-fluid-a absolute -inset-16 size-[calc(100%+8rem)] object-cover blur-[72px] saturate-[1.8]"
                style={{ opacity: 0.55 * (1 - mixP) }}
              />
              <img
                src={mixVisual!.toCover}
                alt=""
                draggable={false}
                className="am-fluid-b absolute -inset-16 size-[calc(100%+8rem)] object-cover blur-[72px] saturate-[1.8]"
                style={{ opacity: 0.55 * mixP }}
              />
            </div>
            )
          : track.cover && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <img
                src={track.cover}
                alt=""
                draggable={false}
                className="am-fluid-a absolute -inset-16 size-[calc(100%+8rem)] object-cover opacity-55 blur-[72px] saturate-[1.8]"
              />
              <img
                src={track.cover}
                alt=""
                draggable={false}
                className="am-fluid-b absolute -inset-16 size-[calc(100%+8rem)] object-cover opacity-35 blur-[96px] saturate-[2]"
              />
            </div>
          )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/38 via-black/48 to-black/72"
        />

        {/* Top grabber & track header (supports pull-down to close on mobile) */}
        <div
          onTouchStart={handleHeaderTouchStart}
          onTouchMove={handleHeaderTouchMove}
          onTouchEnd={handleHeaderTouchEnd}
          onTouchCancel={handleHeaderTouchEnd}
          className="relative z-10 shrink-0 touch-none px-6 pt-2.5 pb-2 sm:px-7"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="收起歌词"
            className="mx-auto mb-2.5 block h-5 w-20 cursor-pointer flex-col items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <span className="mx-auto block h-1 w-[56px] rounded-full bg-white/40 transition-colors hover:bg-white/65" />
          </button>

          <div className="flex items-center gap-3.5">
            <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-white/12 shadow-[0_6px_18px_rgba(0,0,0,0.35)] ring-1 ring-white/15">
              {canDissolveCovers
                ? (
                  <>
                    <img
                      src={mixVisual!.fromCover}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className="absolute inset-0 size-full object-cover"
                      style={{ opacity: 1 - mixP }}
                    />
                    <img
                      src={mixVisual!.toCover}
                      alt={track.title}
                      draggable={false}
                      className="absolute inset-0 size-full object-cover"
                      style={{ opacity: mixP }}
                    />
                  </>
                  )
                : track.cover
                  ? (
                    <img
                      src={track.cover}
                      alt={track.title}
                      draggable={false}
                      className="size-full object-cover"
                    />
                    )
                  : <NoteIcon />}
            </div>

            <div className="min-w-0 flex-1">
              <div className="truncate text-[16px] font-semibold leading-tight tracking-[-0.01em] text-white">
                {track.title}
              </div>
              {track.artist && (
                <div className="mt-0.5 truncate text-[13px] font-normal leading-tight text-white/68">
                  {track.artist}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="关闭歌词"
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white/90 transition-colors hover:bg-white/25 active:scale-95"
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        {/* Scrollable Apple Music depth-blurred synced lyrics */}
        <div
          ref={scrollRef}
          onWheel={handleUserBrowse}
          onTouchMove={handleUserBrowse}
          className="am-lyrics-mask relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-5 pb-[36%] sm:px-7 sm:pt-[12%]"
        >
          {loading && !hasVisibleLines && (
            <p className="py-12 text-center text-sm text-white/55">
              正在加载歌词…
            </p>
          )}

          {!loading && !hasVisibleLines && (
            <div className="flex h-full flex-col items-center justify-center gap-2 py-12 text-white/55">
              <NoteIcon />
              <p className="text-sm">暂无歌词</p>
            </div>
          )}

          {hasVisibleLines && (
            <div className="flex flex-col gap-1.5">
              {lines.map((line, i) => {
                const showInterludeBefore = interlude.active && interlude.beforeIndex === i

                if (line.text === '') {
                  return showInterludeBefore
                    ? <InterludeDots key={`interlude-${i}`} progress={interlude.progress} />
                    : null
                }

                const isActive = i === activeIndex
                const hasWords = Boolean(line.words && line.words.length > 0)
                const visualOrder = visualOrderMap.get(i) ?? 0
                const distance = Math.abs(visualOrder - activeVisualOrder)
                const isPast = visualOrder < activeVisualOrder

                let opacity = 1
                if (!isActive) {
                  if (isPast)
                    opacity = 0.36
                  else if (distance === 1)
                    opacity = 0.56
                  else if (distance === 2)
                    opacity = 0.42
                  else
                    opacity = 0.28
                }

                const blurPx = isActive || isUserScrolling
                  ? 0
                  : Math.min(4.2, distance * 1.1)

                return (
                  <div key={`${line.time}-${i}`} className="flex flex-col">
                    {showInterludeBefore && (
                      <InterludeDots progress={interlude.progress} />
                    )}
                    <button
                      ref={(el) => {
                        lineRefs.current[i] = el
                      }}
                      type="button"
                      onClick={() => {
                        setIsUserScrolling(false)
                        if (userScrollTimerRef.current)
                          clearTimeout(userScrollTimerRef.current)
                        onSeek(line.time, true)
                      }}
                      aria-current={isActive ? 'true' : undefined}
                      className={cn(
                        '-mx-3 origin-left cursor-pointer rounded-[14px] px-3 py-1.5 text-left text-[20px] font-bold leading-[1.36] tracking-[-0.02em] transition-all duration-300 ease-out hover:bg-white/[0.08] active:bg-white/[0.14] sm:text-[23px]',
                        isActive ? 'scale-100 text-white' : 'scale-[0.97] text-white',
                      )}
                      style={{
                        opacity,
                        filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none',
                        textShadow: isActive && !hasWords ? '0 0 22px rgba(255, 255, 255, 0.22)' : 'none',
                      }}
                    >
                      {hasWords
                        ? (
                          <WordTimedLine
                            words={line.words!}
                            isActive={isActive}
                            currentTime={currentTime}
                          />
                          )
                        : <span className="block">{line.text}</span>}
                      {line.translation && (
                        <span
                          className={cn(
                            'mt-1 block text-[13px] font-medium leading-[1.45] tracking-normal sm:text-[15px]',
                            isActive ? 'text-white/78' : 'text-white/62',
                          )}
                        >
                          {line.translation}
                        </span>
                      )}
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Bottom scrubber & playback transport */}
        <div className="relative z-10 shrink-0 touch-none px-6 pt-2 pb-4 sm:px-7 sm:pb-5">
          <div className="mb-1">
            <input
              type="range"
              aria-label="播放进度"
              min={0}
              max={safeDuration || 1}
              step={0.1}
              value={Math.min(effectiveTime, safeDuration || 1)}
              disabled={safeDuration <= 0}
              onChange={event => setSeekingTime(Number(event.target.value))}
              onPointerUp={commitSeek}
              onPointerCancel={commitSeek}
              onMouseUp={commitSeek}
              onTouchEnd={commitSeek}
              onTouchCancel={commitSeek}
              onKeyUp={commitSeek}
              className={cn('am-scrubber', isMixing && 'am-scrubber-mixing')}
              style={{ '--am-progress': `${progressPct}%` } as CSSProperties}
            />
            <div className="mt-0.5 flex items-center justify-between font-mono text-[11px] tabular-nums text-white/55">
              <span>{formatTime(effectiveTime)}</span>
              <span>
                -
                {formatTime(remaining)}
              </span>
            </div>
          </div>

          <div className="mt-1 flex items-center justify-center gap-8">
            <button
              type="button"
              disabled={!hasMultiple}
              onClick={onPrev}
              aria-label="上一首"
              className={cn(
                'inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-white transition-transform hover:bg-white/10 active:scale-90',
                !hasMultiple && 'cursor-default opacity-30 hover:bg-transparent active:scale-100',
              )}
            >
              <PrevIcon />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? '暂停播放' : '开始播放'}
              aria-pressed={isPlaying}
              className="inline-flex size-12 cursor-pointer items-center justify-center rounded-full text-white transition-transform hover:bg-white/12 active:scale-90"
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>

            <button
              type="button"
              disabled={!hasMultiple}
              onClick={onNext}
              aria-label="下一首"
              className={cn(
                'inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-white transition-transform hover:bg-white/10 active:scale-90',
                !hasMultiple && 'cursor-default opacity-30 hover:bg-transparent active:scale-100',
              )}
            >
              <NextIcon />
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  return usePortal ? createPortal(sheetNode, document.body) : sheetNode
}
