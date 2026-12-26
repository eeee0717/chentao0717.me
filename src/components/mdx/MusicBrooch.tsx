import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { MusicPlayerHandle, MusicTrack } from './MusicPlayer'
import { MusicPlayer } from './MusicPlayer'
import { MusicWhisperBubble } from './MusicWhisperBubble'
import type { FloatingPosition, PigBroochVariant } from '@/components/common/BroochBadge'
import { BroochBadge, FloatingBrooch } from '@/components/common/BroochBadge'
import { cn } from '@/lib/utils'

export interface MusicBroochProps {
  variant?: PigBroochVariant
  fixed?: boolean
  size?: number
  mobileSize?: number
  position?: FloatingPosition
  offset?: { x?: number, y?: number }
  scrollY?: number
  scrollProgress?: number
  targetSelector?: string
  once?: boolean
  zIndex?: number
  title?: string
  artist?: string
  src?: string
  cover?: string
  lyrics?: string
  note?: string | string[]
  noteDuration?: number
  tracks?: MusicTrack[]
  loop?: boolean
  glassVariant?: 'regular' | 'clear'
  hint?: string
  className?: string
}

/**
 * Interactive Pig King brooch trigger that starts background music on click.
 * - Idle: sits on the right edge of the article title card aligned vertically with `<h1>`.
 * - Active: glides smoothly to a fixed right-edge companion spot above the bottom
 *   MusicPlayer pill, auto-tucks to a 1/3 peek when idle, and pops back out with a
 *   consistent left-side Neobrutalism speech bubble on hover, click, or first play of a track.
 */
export function MusicBrooch({
  variant = 'king',
  fixed = false,
  size = 68,
  mobileSize,
  position = 'top-right',
  offset,
  scrollY = 0,
  scrollProgress,
  targetSelector,
  once = true,
  zIndex = 41,
  title,
  artist,
  src,
  cover,
  lyrics,
  note,
  noteDuration,
  tracks,
  loop = true,
  glassVariant,
  hint = '点击国王徽章，开启伴奏',
  className,
}: MusicBroochProps) {
  const playerRef = useRef<MusicPlayerHandle | null>(null)
  const idleRef = useRef<HTMLDivElement | null>(null)
  const companionRef = useRef<HTMLDivElement | null>(null)
  const tuckTimerRef = useRef<number | null>(null)
  const prevWhisperRef = useRef<{
    key: string
    lines: string[]
    durationMs?: number
  } | null>(null)
  const shownNoteKeysRef = useRef<Set<string>>(new Set())

  const [mounted, setMounted] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [headerTarget, setHeaderTarget] = useState<Element | null>(null)
  const [headerTopY, setHeaderTopY] = useState<number>(106)
  const [titleTopY, setTitleTopY] = useState<number>(184)
  const [dockTopY, setDockTopY] = useState<number>(728)
  const [playerVisible, setPlayerVisible] = useState(false)
  const [glideFrom, setGlideFrom] = useState<{ right: number, top: number } | null>(null)
  const [glideSettled, setGlideSettled] = useState(false)
  const [tucked, setTucked] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [activeTrack, setActiveTrack] = useState<MusicTrack | null>(() => {
    if (tracks && tracks.length > 0)
      return tracks[0]
    if (src)
      return { title: title ?? '未知曲目', artist: artist ?? '', src, cover, lyrics, note, noteDuration }
    return null
  })
  const [activeWhisper, setActiveWhisper] = useState<{
    key: string
    lines: string[]
    durationMs?: number
  } | null>(null)

  useEffect(() => {
    setMounted(true)
    setHeaderTarget(document.querySelector('main header'))

    const mqMobile = window.matchMedia?.('(max-width: 639px)')
    const mqMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')

    const syncMobile = () => setIsMobile(Boolean(mqMobile?.matches))
    const syncMotion = () => setReduceMotion(Boolean(mqMotion?.matches))

    syncMobile()
    syncMotion()
    mqMobile?.addEventListener?.('change', syncMobile)
    mqMotion?.addEventListener?.('change', syncMotion)

    return () => {
      mqMobile?.removeEventListener?.('change', syncMobile)
      mqMotion?.removeEventListener?.('change', syncMotion)
    }
  }, [])

  const resolvedSize = isMobile ? (mobileSize ?? Math.min(size, 56)) : size
  const useCompanionMode = !fixed
    && position === 'top-right'
    && offset?.x === undefined
    && offset?.y === undefined

  useEffect(() => {
    if (!mounted)
      return

    const measure = () => {
      setDockTopY(Math.max(88, window.innerHeight - 104 - resolvedSize))

      const heading = (headerTarget?.querySelector('h1') ?? document.querySelector('main header h1') ?? document.querySelector('h1')) as HTMLElement | null
      if (!heading)
        return

      const headingRect = heading.getBoundingClientRect()
      if (useCompanionMode && headerTarget) {
        const headerRect = headerTarget.getBoundingClientRect()
        const relCenterY = (headingRect.top - headerRect.top) + headingRect.height / 2
        setHeaderTopY(Math.round(relCenterY - resolvedSize / 2))
      }
      else if (position.startsWith('top') && offset?.y === undefined) {
        const centerY = headingRect.top + window.scrollY + headingRect.height / 2
        setTitleTopY(Math.max(72, Math.round(centerY - resolvedSize / 2)))
      }
    }

    measure()
    window.addEventListener('resize', measure, { passive: true })
    return () => window.removeEventListener('resize', measure)
  }, [mounted, useCompanionMode, headerTarget, position, offset?.y, resolvedSize])

  // Trigger glide animation on the next frame after first activation.
  useEffect(() => {
    if (!playerVisible || glideSettled)
      return

    if (reduceMotion) {
      setGlideSettled(true)
      return
    }

    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setGlideSettled(true)
      })
    })

    return () => {
      cancelAnimationFrame(raf1)
      if (raf2)
        cancelAnimationFrame(raf2)
    }
  }, [playerVisible, glideSettled, reduceMotion])

  // Trigger each track's speech bubble once per visit (pure in-memory, resets on reload).
  useEffect(() => {
    if (!playerVisible || sheetOpen || !activeTrack) {
      setActiveWhisper(null)
      return
    }

    if (activeWhisper && activeWhisper.key !== activeTrack.src) {
      setActiveWhisper(null)
      return
    }

    if (!isPlaying)
      return

    const rawNote = activeTrack.note ?? (tracks?.length ? undefined : note)
    const lines = (Array.isArray(rawNote) ? rawNote : (rawNote ? [rawNote] : []))
      .map(item => item.trim())
      .filter(Boolean)

    if (lines.length === 0 || shownNoteKeysRef.current.has(activeTrack.src))
      return

    shownNoteKeysRef.current.add(activeTrack.src)
    setActiveWhisper({
      key: activeTrack.src,
      lines,
      durationMs: activeTrack.noteDuration ?? noteDuration,
    })
  }, [playerVisible, sheetOpen, isPlaying, activeTrack, activeWhisper, tracks, note, noteDuration])

  const clearTuckTimer = useCallback(() => {
    if (tuckTimerRef.current !== null) {
      window.clearTimeout(tuckTimerRef.current)
      tuckTimerRef.current = null
    }
  }, [])

  const scheduleTuck = useCallback((delayMs: number) => {
    clearTuckTimer()
    tuckTimerRef.current = window.setTimeout(() => {
      tuckTimerRef.current = null
      setTucked(true)
    }, delayMs)
  }, [clearTuckTimer])

  useEffect(() => clearTuckTimer, [clearTuckTimer])

  // Event-driven tuck state machine for desktop hover and speech bubble completion.
  useEffect(() => {
    const hadWhisper = Boolean(prevWhisperRef.current)
    prevWhisperRef.current = activeWhisper

    if (!playerVisible || !useCompanionMode)
      return

    if (sheetOpen) {
      clearTuckTimer()
      setTucked(true)
      return
    }

    if (activeWhisper || hovered) {
      clearTuckTimer()
      setTucked(false)
      return
    }

    if (hadWhisper)
      scheduleTuck(450)
  }, [playerVisible, useCompanionMode, sheetOpen, activeWhisper, hovered, clearTuckTimer, scheduleTuck])

  // Touch / mobile friendly immediate tuck on outside tap or scroll when popped out without a bubble.
  useEffect(() => {
    if (!playerVisible || !useCompanionMode || tucked || activeWhisper || hovered || sheetOpen)
      return

    const startScrollY = window.scrollY
    const handleOutsidePointerDown = (event: globalThis.PointerEvent) => {
      if (companionRef.current?.contains(event.target as Node))
        return
      clearTuckTimer()
      setTucked(true)
    }
    const handleScroll = () => {
      if (Math.abs(window.scrollY - startScrollY) > 12) {
        clearTuckTimer()
        setTucked(true)
      }
    }

    window.addEventListener('pointerdown', handleOutsidePointerDown, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', handleOutsidePointerDown)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [playerVisible, useCompanionMode, tucked, activeWhisper, hovered, sheetOpen, clearTuckTimer])

  const trackLabel = activeTrack?.title ?? title ?? tracks?.[0]?.title ?? '背景音乐'
  const baseOffsetX = offset?.x ?? 0
  const baseOffsetY = offset?.y ?? (position.startsWith('top') ? titleTopY : (isMobile ? 16 : 24))
  const resolvedOffset = {
    x: baseOffsetX,
    y: position.startsWith('bottom') && playerVisible
      ? Math.max(baseOffsetY, isMobile ? 80 : 88)
      : baseOffsetY,
  }

  function handleClick() {
    clearTuckTimer()
    if (!playerVisible) {
      if (useCompanionMode && idleRef.current) {
        const rect = idleRef.current.getBoundingClientRect()
        setGlideFrom({
          right: Math.max(0, window.innerWidth - rect.right),
          top: rect.top,
        })
        setGlideSettled(false)
      }
      setTucked(false)
      setPlayerVisible(true)

      const firstTrack = activeTrack ?? (tracks && tracks.length > 0 ? tracks[0] : null)
      const rawNote = firstTrack?.note ?? (tracks?.length ? undefined : note)
      const hasPendingNote = (Array.isArray(rawNote) ? rawNote : (rawNote ? [rawNote] : []))
        .some(item => item.trim().length > 0)
        && Boolean(firstTrack?.src && !shownNoteKeysRef.current.has(firstTrack.src))

      if (useCompanionMode && !hasPendingNote && !hovered)
        scheduleTuck(1400)

      // Trigger play synchronously inside the click gesture for iOS Safari / WeChat.
      playerRef.current?.play()
      return
    }

    setTucked(false)
    playerRef.current?.toggle()
    if (useCompanionMode && !hovered && !activeWhisper)
      scheduleTuck(2000)
  }

  const tooltip = playerVisible
    ? `${isPlaying ? '正在播放' : '已暂停'} · ${trackLabel}（点击${isPlaying ? '暂停' : '继续'}）`
    : hint

  const statusDot = playerVisible && (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute top-0 right-0.5 size-2.5 rounded-full border-2 border-border',
        isPlaying ? 'bg-main animate-pulse' : 'bg-foreground/40',
      )}
    />
  )

  const companionTransform = !glideSettled
    ? 'translate3d(0, 0, 0)'
    : (tucked ? 'translate3d(66%, 0, 0)' : 'translate3d(-10px, 0, 0)')

  const companionTransition = reduceMotion
    ? 'none'
    : 'top 480ms cubic-bezier(0.22, 1, 0.36, 1), right 480ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)'

  return (
    <>
      {/* Idle phase: perched at the right edge of the article title card */}
      {mounted && useCompanionMode && !playerVisible && headerTarget && createPortal(
        <div
          ref={idleRef}
          className="not-prose absolute -right-3 inline-flex leading-none sm:-right-5"
          style={{ zIndex, top: headerTopY }}
        >
          <BroochBadge
            variant={variant}
            size={resolvedSize}
            flippable={false}
            onClick={handleClick}
            ariaLabel={tooltip}
            tooltip={tooltip}
            className={className}
          />
        </div>,
        headerTarget,
      )}

      {/* Active companion phase: glides to fixed right edge, auto-tucks to 1/3 peek, pops out with bubble */}
      {mounted && useCompanionMode && playerVisible && createPortal(
        <div
          ref={companionRef}
          onPointerEnter={(event) => {
            if (event.pointerType !== 'mouse')
              return
            clearTuckTimer()
            setHovered(true)
            setTucked(false)
          }}
          onPointerLeave={(event) => {
            if (event.pointerType !== 'mouse')
              return
            setHovered(false)
            if (!activeWhisper && !sheetOpen)
              scheduleTuck(350)
          }}
          className="not-prose fixed inline-flex leading-none"
          style={{
            zIndex,
            right: !glideSettled && glideFrom ? glideFrom.right : 0,
            top: !glideSettled && glideFrom ? glideFrom.top : dockTopY,
            transform: companionTransform,
            transition: companionTransition,
          }}
        >
          {activeWhisper && (
            <MusicWhisperBubble
              key={activeWhisper.key}
              lines={activeWhisper.lines}
              durationMs={activeWhisper.durationMs}
              placement="left"
              onDismiss={() => setActiveWhisper(null)}
            />
          )}
          <BroochBadge
            variant={variant}
            size={resolvedSize}
            flippable={false}
            onClick={handleClick}
            ariaLabel={tooltip}
            tooltip={tucked ? undefined : tooltip}
            className={className}
          />
          {statusDot}
        </div>,
        document.body,
      )}

      {/* Fallback non-companion absolute edge mode (custom offset / position) */}
      {mounted && !fixed && !useCompanionMode && createPortal(
        <div
          className="not-prose absolute inline-flex leading-none"
          style={{
            zIndex,
            top: baseOffsetY,
            ...(position.endsWith('left') ? { left: baseOffsetX } : { right: baseOffsetX }),
          }}
        >
          {activeWhisper && (
            <MusicWhisperBubble
              key={activeWhisper.key}
              lines={activeWhisper.lines}
              durationMs={activeWhisper.durationMs}
              placement={position.endsWith('left') ? 'responsive' : 'left'}
              onDismiss={() => setActiveWhisper(null)}
            />
          )}
          <BroochBadge
            variant={variant}
            size={resolvedSize}
            flippable={false}
            onClick={handleClick}
            ariaLabel={tooltip}
            tooltip={tooltip}
            className={className}
          />
          {statusDot}
        </div>,
        document.body,
      )}

      {/* Explicit fixed mode */}
      {mounted && fixed && createPortal(
        <FloatingBrooch
          variant={variant}
          size={resolvedSize}
          position={position}
          offset={resolvedOffset}
          scrollY={scrollY}
          scrollProgress={scrollProgress}
          targetSelector={targetSelector}
          once={once}
          zIndex={zIndex}
          flippable={false}
          onClick={handleClick}
          ariaLabel={tooltip}
          tooltip={tooltip}
          className={className}
          wrapperClassName={cn(
            'not-prose',
            playerVisible && 'after:pointer-events-none after:absolute after:top-0 after:right-0.5 after:size-2.5 after:rounded-full after:border-2 after:border-border after:content-[\'\']',
            playerVisible && (isPlaying ? 'after:bg-main after:animate-pulse' : 'after:bg-foreground/40'),
          )}
        />,
        document.body,
      )}

      <MusicPlayer
        ref={playerRef}
        visible={playerVisible}
        onPlayingChange={setIsPlaying}
        onTrackChange={track => setActiveTrack(track)}
        onSheetOpenChange={setSheetOpen}
        title={title}
        artist={artist}
        src={src}
        cover={cover}
        lyrics={lyrics}
        note={note}
        noteDuration={noteDuration}
        tracks={tracks}
        loop={loop}
        variant={glassVariant}
      />
    </>
  )
}
