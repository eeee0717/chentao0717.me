import type { CSSProperties, Ref } from 'react'
import { Glass } from 'glisse'
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'

export interface MusicTrack {
  title: string
  artist: string
  src: string
  cover?: string
}

export interface MusicPlayerHandle {
  play: () => void
  pause: () => void
  toggle: () => void
}

export interface MusicPlayerProps {
  title?: string
  artist?: string
  src?: string
  cover?: string
  tracks?: MusicTrack[]
  loop?: boolean
  visible?: boolean
  onPlayingChange?: (playing: boolean) => void
  variant?: 'regular' | 'clear'
  interactive?: boolean
  glassStyle?: CSSProperties
  className?: string
  ref?: Ref<MusicPlayerHandle>
}

function PlayIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-[20px] translate-x-[1px]"
      aria-hidden="true"
    >
      <path d="M6.5 4.88c0-1.08 1.18-1.74 2.11-1.18l11.2 6.72c.9.54.9 1.84 0 2.38l-11.2 6.72c-.93.56-2.11-.1-2.11-1.18V4.88Z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-[20px]"
      aria-hidden="true"
    >
      <rect x="6" y="4.5" width="4.25" height="15" rx="1.4" />
      <rect x="13.75" y="4.5" width="4.25" height="15" rx="1.4" />
    </svg>
  )
}

function NextIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-[24px]"
      aria-hidden="true"
    >
      <path d="M3.2 6.18c0-.99 1.07-1.6 1.92-1.1l6.65 3.92V6.18c0-.99 1.07-1.6 1.92-1.1l8.6 5.07a1.28 1.28 0 0 1 0 2.2l-8.6 5.07c-.85.5-1.92-.11-1.92-1.1v-2.82l-6.65 3.92c-.85.5-1.92-.11-1.92-1.1V6.18Z" />
    </svg>
  )
}

function NoteFallbackIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-3.5 opacity-70"
      aria-hidden="true"
    >
      <path d="M19 3.5v11.75a3.75 3.75 0 1 1-1.8-3.2V7.22l-8.4 1.68v8.35a3.75 3.75 0 1 1-1.8-3.2V7.26c0-.87.61-1.61 1.46-1.78l8.8-1.76A1.5 1.5 0 0 1 19 3.5Z" />
    </svg>
  )
}

const PILL_GLASS_STYLE = {
  'borderRadius': 9999,
  '--lg-blur': '2px',
  '--lg-glass-bend': '3',
  '--lg-glass-dispersion': '1',
  '--lg-rim-shine': '0.45',
} as CSSProperties

/**
 * Floating iOS 26 Liquid Glass mini music player inspired by Apple Music.
 * Rendered via portal to document.body without transforms so Glisse's refraction
 * lens coordinates remain aligned with scrolled article content.
 */
export function MusicPlayer({
  title,
  artist,
  src,
  cover,
  tracks,
  loop = false,
  visible = true,
  onPlayingChange,
  variant,
  interactive = true,
  glassStyle,
  className,
  ref,
}: MusicPlayerProps) {
  const playlist = useMemo<MusicTrack[]>(() => {
    if (tracks && tracks.length > 0)
      return tracks
    if (src) {
      return [
        {
          title: title ?? '未知曲目',
          artist: artist ?? '',
          src,
          cover,
        },
      ]
    }
    return []
  }, [tracks, src, title, artist, cover])

  const [mounted, setMounted] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const resumeAfterSwitchRef = useRef(false)
  const prevSrcRef = useRef<string | null>(null)
  const onPlayingChangeRef = useRef(onPlayingChange)

  useEffect(() => {
    onPlayingChangeRef.current = onPlayingChange
  }, [onPlayingChange])

  const updatePlaying = useCallback((nextPlaying: boolean) => {
    setIsPlaying(nextPlaying)
    onPlayingChangeRef.current?.(nextPlaying)
  }, [])

  const safeIndex = playlist.length > 0 ? Math.min(currentIndex, playlist.length - 1) : 0
  const currentTrack = playlist[safeIndex]
  const hasMultiple = playlist.length > 1

  useEffect(() => {
    setMounted(true)
    return () => {
      const audio = audioRef.current
      if (audio)
        audio.pause()
    }
  }, [])

  useEffect(() => {
    if (currentIndex !== safeIndex)
      setCurrentIndex(safeIndex)
  }, [currentIndex, safeIndex])

  useEffect(() => {
    const audio = audioRef.current
    const trackSrc = currentTrack?.src ?? null
    if (!audio || !trackSrc)
      return

    if (prevSrcRef.current !== null && prevSrcRef.current !== trackSrc) {
      audio.load()
      if (resumeAfterSwitchRef.current) {
        resumeAfterSwitchRef.current = false
        audio.play().catch(() => {
          updatePlaying(false)
        })
      }
    }
    prevSrcRef.current = trackSrc
  }, [currentTrack?.src, updatePlaying])

  const handlePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio)
      return
    audio.play().catch(() => {
      updatePlaying(false)
    })
  }, [updatePlaying])

  const handlePause = useCallback(() => {
    audioRef.current?.pause()
  }, [])

  const handleTogglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio)
      return

    if (audio.paused)
      handlePlay()
    else
      handlePause()
  }, [handlePlay, handlePause])

  useImperativeHandle(ref, () => ({
    play: handlePlay,
    pause: handlePause,
    toggle: handleTogglePlay,
  }), [handlePlay, handlePause, handleTogglePlay])

  const handleNext = useCallback(() => {
    if (playlist.length <= 1)
      return
    resumeAfterSwitchRef.current = isPlaying
    setCurrentIndex(prev => (prev + 1) % playlist.length)
  }, [playlist.length, isPlaying])

  const handleEnded = useCallback(() => {
    if (playlist.length <= 1) {
      if (!loop)
        updatePlaying(false)
      return
    }

    const hasNext = safeIndex < playlist.length - 1
    if (hasNext || loop) {
      resumeAfterSwitchRef.current = true
      setCurrentIndex(prev => (prev + 1) % playlist.length)
    }
    else {
      updatePlaying(false)
    }
  }, [playlist.length, safeIndex, loop, updatePlaying])

  useEffect(() => {
    if (!mounted || !currentTrack || typeof navigator === 'undefined' || !('mediaSession' in navigator))
      return

    const { mediaSession } = navigator
    if (typeof MediaMetadata !== 'undefined') {
      mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        artwork: currentTrack.cover
          ? [{ src: currentTrack.cover }]
          : [],
      })
    }

    const setHandler = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
      try {
        mediaSession.setActionHandler(action, handler)
      }
      catch {
        // Ignore unsupported Media Session actions.
      }
    }

    setHandler('play', () => {
      handlePlay()
    })
    setHandler('pause', () => {
      handlePause()
    })
    setHandler('nexttrack', hasMultiple ? handleNext : null)

    return () => {
      setHandler('play', null)
      setHandler('pause', null)
      setHandler('nexttrack', null)
    }
  }, [mounted, currentTrack, hasMultiple, handleNext, handlePlay, handlePause])

  if (!mounted || !currentTrack)
    return null

  return createPortal(
    <>
      <audio
        ref={audioRef}
        src={currentTrack.src}
        preload="metadata"
        loop={!hasMultiple && loop}
        onPlay={() => updatePlaying(true)}
        onPause={() => updatePlaying(false)}
        onEnded={handleEnded}
        onError={() => updatePlaying(false)}
      />

      {visible && (
        <div
          className="not-prose pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)] animate-in fade-in slide-in-from-bottom-4 duration-300"
        >
          <Glass
            role="region"
            aria-label="音乐播放器"
            variant={variant}
            interactive={interactive}
            style={glassStyle ? { ...PILL_GLASS_STYLE, ...glassStyle } : PILL_GLASS_STYLE}
            className={cn(
              'pointer-events-auto flex h-[48px] w-full max-w-[380px] items-center pl-[14px] pr-2 select-none shadow-[0_8px_24px_rgb(0_0_0/0.12)] [--lg-glass:rgb(255_255_255/0.3)] [--lg-glass-clear:rgb(255_255_255/0.3)] dark:shadow-[0_10px_28px_rgb(0_0_0/0.4)] dark:[--lg-glass:rgb(24_24_28/0.3)] dark:[--lg-glass-clear:rgb(24_24_28/0.3)]',
              className,
            )}
          >
            <div className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-black/[0.08] text-[var(--lg-foreground)] ring-1 ring-black/10 dark:bg-white/[0.12] dark:ring-white/15">
              {currentTrack.cover
                ? (
                  <img
                    src={currentTrack.cover}
                    alt={currentTrack.title}
                    draggable={false}
                    className="size-full object-cover"
                  />
                  )
                : (
                  <NoteFallbackIcon />
                  )}
            </div>

            <div className="min-w-0 flex-1 pl-2.5 pr-1.5">
              <div className="truncate text-[13px] font-semibold leading-[15px] tracking-[-0.01em] text-[var(--lg-foreground)]">
                {currentTrack.title}
              </div>
              {currentTrack.artist && (
                <div className="truncate text-[11px] font-normal leading-[13px] text-[var(--lg-foreground)]/74">
                  {currentTrack.artist}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? '暂停播放' : '开始播放'}
                aria-pressed={isPlaying}
                className="inline-flex size-[38px] cursor-pointer items-center justify-center rounded-full text-[var(--lg-foreground)] transition-transform hover:bg-black/[0.06] active:scale-90 dark:hover:bg-white/[0.12]"
              >
                {isPlaying ? <PauseIcon /> : <PlayIcon />}
              </button>

              {hasMultiple && (
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="下一首"
                  className="inline-flex size-[38px] cursor-pointer items-center justify-center rounded-full text-[var(--lg-foreground)] transition-transform hover:bg-black/[0.06] active:scale-90 dark:hover:bg-white/[0.12]"
                >
                  <NextIcon />
                </button>
              )}
            </div>
          </Glass>
        </div>
      )}
    </>,
    document.body,
  )
}
