import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { MusicPlayerHandle, MusicTrack } from './MusicPlayer'
import { MusicPlayer } from './MusicPlayer'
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
  tracks?: MusicTrack[]
  loop?: boolean
  glassVariant?: 'regular' | 'clear'
  hint?: string
  className?: string
}

/**
 * Floating edge brooch trigger that starts background music on click
 * and reveals the floating Liquid Glass MusicPlayer at the bottom of the screen.
 * Defaults to flush right edge (`right: 0`) aligned vertically with the article title.
 */
export function MusicBrooch({
  variant = 'king',
  fixed = false,
  size = 96,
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
  tracks,
  loop = true,
  glassVariant,
  hint = '点击国王徽章，开启伴奏',
  className,
}: MusicBroochProps) {
  const playerRef = useRef<MusicPlayerHandle | null>(null)
  const [mounted, setMounted] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [headerTarget, setHeaderTarget] = useState<Element | null>(null)
  const [titleTopY, setTitleTopY] = useState<number>(184)
  const [playerVisible, setPlayerVisible] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    setMounted(true)
    setHeaderTarget(document.querySelector('main header'))
    const mq = window.matchMedia?.('(max-width: 639px)')
    if (!mq)
      return

    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener?.('change', update)
    return () => mq.removeEventListener?.('change', update)
  }, [])

  const pinToHeaderCard = !fixed
    && !isMobile
    && position === 'top-right'
    && offset?.x === undefined
    && offset?.y === undefined
    && Boolean(headerTarget)
  const resolvedSize = isMobile
    ? (mobileSize ?? Math.round(size * 0.625))
    : (pinToHeaderCard ? Math.min(size, 68) : size)

  useEffect(() => {
    if (!mounted || pinToHeaderCard || !position.startsWith('top') || offset?.y !== undefined)
      return

    const measureTitleY = () => {
      const heading = document.querySelector('main header h1') ?? document.querySelector('h1')
      if (!heading)
        return
      const rect = heading.getBoundingClientRect()
      const centerY = rect.top + window.scrollY + rect.height / 2
      setTitleTopY(Math.max(72, Math.round(centerY - resolvedSize / 2)))
    }

    measureTitleY()
    window.addEventListener('resize', measureTitleY, { passive: true })
    return () => window.removeEventListener('resize', measureTitleY)
  }, [mounted, pinToHeaderCard, position, offset?.y, resolvedSize])

  const trackLabel = title ?? tracks?.[0]?.title ?? '背景音乐'
  const baseOffsetX = offset?.x ?? 0
  const baseOffsetY = offset?.y ?? (position.startsWith('top') ? titleTopY : (isMobile ? 16 : 24))
  const resolvedOffset = {
    x: baseOffsetX,
    y: position.startsWith('bottom') && playerVisible
      ? Math.max(baseOffsetY, isMobile ? 80 : 88)
      : baseOffsetY,
  }

  function handleClick() {
    if (!playerVisible) {
      setPlayerVisible(true)
      // Trigger play synchronously inside the click gesture for iOS Safari / WeChat.
      playerRef.current?.play()
      return
    }
    playerRef.current?.toggle()
  }

  const tooltip = playerVisible
    ? `${isPlaying ? '正在播放' : '已暂停'} · ${trackLabel}（点击${isPlaying ? '暂停' : '继续'}）`
    : hint

  return (
    <>
      {mounted && !fixed && pinToHeaderCard && headerTarget && createPortal(
        <div
          className="not-prose absolute -top-5 -right-5 inline-flex leading-none"
          style={{ zIndex }}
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
          {playerVisible && (
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute top-0 right-0.5 size-2.5 rounded-full border-2 border-border',
                isPlaying ? 'bg-main animate-pulse' : 'bg-foreground/40',
              )}
            />
          )}
        </div>,
        headerTarget,
      )}

      {mounted && !fixed && !pinToHeaderCard && createPortal(
        <div
          className="not-prose absolute inline-flex leading-none"
          style={{
            zIndex,
            top: baseOffsetY,
            ...(position.endsWith('left') ? { left: baseOffsetX } : { right: baseOffsetX }),
          }}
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
          {playerVisible && (
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute top-0 right-0.5 size-2.5 rounded-full border-2 border-border sm:top-1 sm:right-1 sm:size-3',
                isPlaying ? 'bg-main animate-pulse' : 'bg-foreground/40',
              )}
            />
          )}
        </div>,
        document.body,
      )}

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
            playerVisible && 'after:pointer-events-none after:absolute after:top-0 after:right-0.5 after:size-2.5 after:rounded-full after:border-2 after:border-border after:content-[\'\'] sm:after:top-1 sm:after:right-1 sm:after:size-3',
            playerVisible && (isPlaying ? 'after:bg-main after:animate-pulse' : 'after:bg-foreground/40'),
          )}
        />,
        document.body,
      )}

      <MusicPlayer
        ref={playerRef}
        visible={playerVisible}
        onPlayingChange={setIsPlaying}
        title={title}
        artist={artist}
        src={src}
        cover={cover}
        tracks={tracks}
        loop={loop}
        variant={glassVariant}
      />
    </>
  )
}
