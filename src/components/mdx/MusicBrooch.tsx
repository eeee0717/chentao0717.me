import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { BroochGuideArrow } from './BroochGuideArrow'
import type { MusicTrack } from './MusicPlayer'
import { MusicWhisperBubble } from './MusicWhisperBubble'
import type { FloatingPosition, PigBroochVariant } from '@/components/common/BroochBadge'
import { BroochBadge, FloatingBrooch } from '@/components/common/BroochBadge'
import { musicStore } from '@/lib/music-store'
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
  autoPlay?: boolean
  showGuide?: boolean
  guideText?: string
  className?: string
}

/**
 * Interactive Pig King brooch trigger backed by the site-wide `musicStore`.
 * - Starts perched at the fixed right edge of the viewport above the bottom
 *   MusicPlayer pill, fully visible before the first click.
 * - After clicking and finishing the track's speech bubble, auto-tucks to a 1/3
 *   peek and pops back out with a consistent left-side Neobrutalism speech bubble
 *   on hover, click, or first play of an unshown track.
 * - When returning to the page while playback is already running via
 *   `GlobalMusicHost`, stays neatly synced and tucked without replaying bubbles.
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
  autoPlay = true,
  showGuide = true,
  guideText = '戳我🎵',
  className,
}: MusicBroochProps) {
  const companionRef = useRef<HTMLDivElement | null>(null)
  const tuckTimerRef = useRef<number | null>(null)
  const guideExitTimerRef = useRef<number | null>(null)
  const initializedVisibilityRef = useRef(false)
  const autoPlayTriggeredRef = useRef(false)
  const isMountedRef = useRef(true)
  const weChatHandlerRef = useRef<(() => void) | null>(null)
  const prevWhisperRef = useRef<{
    key: string
    lines: string[]
    durationMs?: number
  } | null>(null)

  const resolvedTracks = useMemo<MusicTrack[]>(() => {
    if (tracks && tracks.length > 0)
      return tracks
    if (src)
      return [{ title: title ?? '未知曲目', artist: artist ?? '', src, cover, lyrics, note, noteDuration }]
    return []
  }, [tracks, src, title, artist, cover, lyrics, note, noteDuration])

  const globalState = useSyncExternalStore(
    musicStore.subscribe,
    musicStore.getSnapshot,
    musicStore.getServerSnapshot,
  )

  const isSamePlaylist = globalState.visible
    && resolvedTracks.length > 0
    && globalState.tracks[0]?.src === resolvedTracks[0]?.src
  const playerVisible = isSamePlaylist
  const isPlaying = isSamePlaylist && globalState.isPlaying
  const sheetOpen = isSamePlaylist && globalState.sheetOpen
  const activeTrack = (isSamePlaylist ? globalState.activeTrack : null) ?? resolvedTracks[0] ?? null

  const autoPlayContextRef = useRef({
    autoPlay,
    resolvedTracks,
    isSamePlaylist,
    globalVisible: globalState.visible,
    loop,
    glassVariant,
  })
  autoPlayContextRef.current = {
    autoPlay,
    resolvedTracks,
    isSamePlaylist,
    globalVisible: globalState.visible,
    loop,
    glassVariant,
  }

  const [mounted, setMounted] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [titleTopY, setTitleTopY] = useState<number>(184)
  const [tucked, setTucked] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [autoPlayPending, setAutoPlayPending] = useState(autoPlay)
  const [guideDismissed, setGuideDismissed] = useState(false)
  const [guideExiting, setGuideExiting] = useState(false)
  const [activeWhisper, setActiveWhisper] = useState<{
    key: string
    lines: string[]
    durationMs?: number
  } | null>(null)

  useEffect(() => {
    setMounted(true)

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

  // Start neatly tucked if returning to this page while the playlist is already active.
  useEffect(() => {
    if (!mounted || initializedVisibilityRef.current)
      return
    initializedVisibilityRef.current = true
    const firstSrc = resolvedTracks[0]?.src
    if (isSamePlaylist)
      setTucked(true)
    if (isSamePlaylist || (firstSrc && musicStore.hasSeenGuide(firstSrc)))
      setGuideDismissed(true)
  }, [mounted, isSamePlaylist, resolvedTracks])

  // Attempt autoplay once on entry; fall back cleanly to the hand-drawn guide arrow when blocked.
  useEffect(() => {
    if (!mounted || autoPlayTriggeredRef.current)
      return
    autoPlayTriggeredRef.current = true

    const ctx = autoPlayContextRef.current
    const firstSrc = ctx.resolvedTracks[0]?.src
    if (!ctx.autoPlay || !firstSrc || ctx.isSamePlaylist || ctx.globalVisible || musicStore.hasAttemptedAutoPlay(firstSrc)) {
      setAutoPlayPending(false)
      return
    }

    musicStore.tryAutoPlay(ctx.resolvedTracks, { loop: ctx.loop, variant: ctx.glassVariant }).then((started) => {
      if (!isMountedRef.current)
        return
      if (started) {
        setGuideDismissed(true)
        setAutoPlayPending(false)
        return
      }

      setAutoPlayPending(false)
      if (typeof document !== 'undefined' && /MicroMessenger/i.test(navigator.userAgent)) {
        const handler = () => {
          const latest = autoPlayContextRef.current
          musicStore.tryAutoPlay(latest.resolvedTracks, { loop: latest.loop, variant: latest.glassVariant, forceRetry: true }).then((ok) => {
            if (isMountedRef.current && ok)
              setGuideDismissed(true)
          })
        }
        const bridge = (window as unknown as {
          WeixinJSBridge?: { invoke: (cmd: string, args: Record<string, unknown>, cb: () => void) => void }
        }).WeixinJSBridge
        if (bridge) {
          bridge.invoke('getNetworkType', {}, handler)
        }
        else {
          weChatHandlerRef.current = handler
          document.addEventListener('WeixinJSBridgeReady', handler, { once: true })
        }
      }
    })
  }, [mounted])

  const resolvedSize = isMobile ? (mobileSize ?? Math.min(size, 56)) : size
  const useCompanionMode = !fixed
    && position === 'top-right'
    && offset?.x === undefined
    && offset?.y === undefined

  useEffect(() => {
    if (!mounted || useCompanionMode || fixed || !position.startsWith('top') || offset?.y !== undefined)
      return

    const measure = () => {
      const heading = (document.querySelector('main header h1') ?? document.querySelector('h1')) as HTMLElement | null
      if (!heading)
        return

      const headingRect = heading.getBoundingClientRect()
      const centerY = headingRect.top + window.scrollY + headingRect.height / 2
      setTitleTopY(Math.max(72, Math.round(centerY - resolvedSize / 2)))
    }

    measure()
    window.addEventListener('resize', measure, { passive: true })
    return () => window.removeEventListener('resize', measure)
  }, [mounted, useCompanionMode, fixed, position, offset?.y, resolvedSize])

  // Trigger each track's speech bubble once per visit (persists across client navigations, resets on reload).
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

    if (lines.length === 0 || musicStore.hasShownNote(activeTrack.src))
      return

    musicStore.markNoteShown(activeTrack.src)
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

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      clearTuckTimer()
      if (guideExitTimerRef.current !== null)
        window.clearTimeout(guideExitTimerRef.current)
      if (weChatHandlerRef.current) {
        document.removeEventListener('WeixinJSBridgeReady', weChatHandlerRef.current)
        weChatHandlerRef.current = null
      }
    }
  }, [clearTuckTimer])

  const dismissGuide = useCallback(() => {
    const firstSrc = resolvedTracks[0]?.src
    if (firstSrc)
      musicStore.markGuideSeen(firstSrc)
    if (guideDismissed || guideExiting)
      return
    if (reduceMotion) {
      setGuideDismissed(true)
      return
    }
    setGuideExiting(true)
    guideExitTimerRef.current = window.setTimeout(() => {
      guideExitTimerRef.current = null
      setGuideDismissed(true)
    }, 220)
  }, [resolvedTracks, guideDismissed, guideExiting, reduceMotion])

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

  const trackLabel = activeTrack?.title ?? title ?? resolvedTracks[0]?.title ?? '背景音乐'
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
    setAutoPlayPending(false)
    dismissGuide()
    if (!isSamePlaylist) {
      if (resolvedTracks.length === 0)
        return

      setTucked(false)

      const firstTrack = resolvedTracks[0]
      const rawNote = firstTrack?.note ?? (tracks?.length ? undefined : note)
      const hasPendingNote = (Array.isArray(rawNote) ? rawNote : (rawNote ? [rawNote] : []))
        .some(item => item.trim().length > 0)
        && Boolean(firstTrack?.src && !musicStore.hasShownNote(firstTrack.src))

      if (useCompanionMode && !hasPendingNote && !hovered)
        scheduleTuck(1400)

      // Start playback synchronously inside the click gesture on the global persistent player.
      musicStore.activateAndPlay(resolvedTracks, { loop, variant: glassVariant })
      return
    }

    setTucked(false)
    musicStore.toggle()
    if (useCompanionMode && !hovered && !activeWhisper)
      scheduleTuck(2000)
  }

  const shouldShowGuide = showGuide && !autoPlayPending && (!playerVisible || guideExiting) && !guideDismissed && !activeWhisper && !sheetOpen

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

  const companionTransform = tucked ? 'translate3d(66%, 0, 0)' : 'translate3d(-10px, 0, 0)'

  const companionTransition = reduceMotion
    ? 'none'
    : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)'

  return (
    <>
      {/* Fixed right-edge companion: fully visible before first click, auto-tucks to 1/3 peek after bubble */}
      {mounted && useCompanionMode && createPortal(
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
            if (playerVisible && !activeWhisper && !sheetOpen)
              scheduleTuck(350)
          }}
          className="not-prose fixed inline-flex leading-none"
          style={{
            zIndex,
            right: 0,
            bottom: 'calc(104px + env(safe-area-inset-bottom))',
            transform: companionTransform,
            transition: companionTransition,
          }}
        >
          {shouldShowGuide && (
            <BroochGuideArrow text={guideText} exiting={guideExiting} />
          )}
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
    </>
  )
}
