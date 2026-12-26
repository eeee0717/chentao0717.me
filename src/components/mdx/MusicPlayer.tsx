import type { CSSProperties, Ref } from 'react'
import { Glass } from 'glisse'
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MusicLyricsSheet } from './MusicLyricsSheet'
import type { LyricLine } from '@/lib/lrc'
import { parseLrc } from '@/lib/lrc'
import { cn } from '@/lib/utils'

const lrcCache = new Map<string, LyricLine[]>()

export interface MusicTrack {
  title: string
  artist: string
  src: string
  cover?: string
  lyrics?: string
  note?: string | string[]
  noteDuration?: number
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
  lyrics?: string
  note?: string | string[]
  noteDuration?: number
  tracks?: MusicTrack[]
  loop?: boolean
  visible?: boolean
  onPlayingChange?: (playing: boolean) => void
  onTrackChange?: (track: MusicTrack, index: number) => void
  onSheetOpenChange?: (open: boolean) => void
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
  lyrics,
  note,
  noteDuration,
  tracks,
  loop = false,
  visible = true,
  onPlayingChange,
  onTrackChange,
  onSheetOpenChange,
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
          lyrics,
          note,
          noteDuration,
        },
      ]
    }
    return []
  }, [tracks, src, title, artist, cover, lyrics, note, noteDuration])

  const [mounted, setMounted] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [lyricLines, setLyricLines] = useState<LyricLine[]>([])
  const [lyricsLoading, setLyricsLoading] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const loadedSrcRef = useRef<string | null>(null)
  const onPlayingChangeRef = useRef(onPlayingChange)
  const onTrackChangeRef = useRef(onTrackChange)
  const onSheetOpenChangeRef = useRef(onSheetOpenChange)

  useEffect(() => {
    onPlayingChangeRef.current = onPlayingChange
  }, [onPlayingChange])

  useEffect(() => {
    onTrackChangeRef.current = onTrackChange
  }, [onTrackChange])

  useEffect(() => {
    onSheetOpenChangeRef.current = onSheetOpenChange
  }, [onSheetOpenChange])

  useEffect(() => {
    onSheetOpenChangeRef.current?.(sheetOpen)
  }, [sheetOpen])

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
    if (currentTrack)
      onTrackChangeRef.current?.(currentTrack, safeIndex)
  }, [currentTrack, safeIndex])

  useEffect(() => {
    const audio = audioRef.current
    const trackSrc = currentTrack?.src ?? null
    if (!audio || !trackSrc)
      return

    if (loadedSrcRef.current !== trackSrc) {
      loadedSrcRef.current = trackSrc
      audio.src = trackSrc
    }
  }, [mounted, currentTrack?.src])

  useEffect(() => {
    if (!sheetOpen)
      return

    const lyricsUrl = currentTrack?.lyrics
    if (!lyricsUrl) {
      setLyricLines([])
      setLyricsLoading(false)
      return
    }

    const cached = lrcCache.get(lyricsUrl)
    if (cached) {
      setLyricLines(cached)
      setLyricsLoading(false)
      return
    }

    let cancelled = false
    setLyricsLoading(true)
    setLyricLines([])

    fetch(lyricsUrl)
      .then((res) => {
        if (!res.ok)
          throw new Error(`HTTP ${res.status}`)
        return res.text()
      })
      .then((text) => {
        const parsed = parseLrc(text)
        lrcCache.set(lyricsUrl, parsed)
        if (!cancelled) {
          setLyricLines(parsed)
          setLyricsLoading(false)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLyricLines([])
          setLyricsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [sheetOpen, currentTrack?.lyrics])

  useEffect(() => {
    if (!sheetOpen || !isPlaying)
      return

    let rafId = 0
    const tick = () => {
      const audio = audioRef.current
      if (audio) {
        const next = audio.currentTime
        setCurrentTime(prev => (next !== prev ? next : prev))
        if (Number.isFinite(audio.duration) && audio.duration > 0)
          setDuration(prev => (prev === audio.duration ? prev : audio.duration))
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [sheetOpen, isPlaying])

  const handlePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !currentTrack)
      return
    if (loadedSrcRef.current !== currentTrack.src) {
      loadedSrcRef.current = currentTrack.src
      audio.src = currentTrack.src
    }
    audio.play().catch(() => {
      updatePlaying(false)
    })
  }, [currentTrack, updatePlaying])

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

  const switchToIndex = useCallback((nextIndex: number, autoPlay: boolean) => {
    const nextTrack = playlist[nextIndex]
    if (!nextTrack)
      return

    setCurrentIndex(nextIndex)
    setCurrentTime(0)
    setDuration(0)

    const audio = audioRef.current
    if (!audio)
      return

    if (loadedSrcRef.current !== nextTrack.src) {
      loadedSrcRef.current = nextTrack.src
      audio.src = nextTrack.src
    }
    audio.currentTime = 0

    // Trigger play synchronously inside the user gesture for iOS Safari / WeChat.
    if (autoPlay) {
      audio.play().catch(() => {
        updatePlaying(false)
      })
    }
    else {
      audio.pause()
      updatePlaying(false)
    }
  }, [playlist, updatePlaying])

  const handlePrev = useCallback(() => {
    if (playlist.length <= 1)
      return
    const shouldPlay = isPlaying || Boolean(audioRef.current && !audioRef.current.paused)
    switchToIndex((safeIndex - 1 + playlist.length) % playlist.length, shouldPlay)
  }, [playlist.length, safeIndex, isPlaying, switchToIndex])

  const handleNext = useCallback(() => {
    if (playlist.length <= 1)
      return
    const shouldPlay = isPlaying || Boolean(audioRef.current && !audioRef.current.paused)
    switchToIndex((safeIndex + 1) % playlist.length, shouldPlay)
  }, [playlist.length, safeIndex, isPlaying, switchToIndex])

  const handleSeek = useCallback((seconds: number, autoPlay = false) => {
    const audio = audioRef.current
    if (!audio)
      return
    const maxTime = Number.isFinite(audio.duration) && audio.duration > 0
      ? audio.duration
      : seconds
    const target = Math.min(maxTime, Math.max(0, seconds))
    audio.currentTime = target
    setCurrentTime(target)
    if (autoPlay && audio.paused) {
      audio.play().catch(() => {
        updatePlaying(false)
      })
    }
  }, [updatePlaying])

  const handleEnded = useCallback(() => {
    if (playlist.length <= 1) {
      if (!loop)
        updatePlaying(false)
      return
    }

    const hasNext = safeIndex < playlist.length - 1
    if (hasNext || loop)
      switchToIndex((safeIndex + 1) % playlist.length, true)
    else
      updatePlaying(false)
  }, [playlist.length, safeIndex, loop, switchToIndex, updatePlaying])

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
        playsInline
        preload="metadata"
        loop={!hasMultiple && loop}
        onPlay={() => updatePlaying(true)}
        onPlaying={() => updatePlaying(true)}
        onPause={() => updatePlaying(false)}
        onEmptied={() => {
          if (audioRef.current?.paused)
            updatePlaying(false)
        }}
        onLoadedMetadata={(e) => {
          const el = e.currentTarget
          if (Number.isFinite(el.duration) && el.duration > 0)
            setDuration(el.duration)
        }}
        onDurationChange={(e) => {
          const el = e.currentTarget
          if (Number.isFinite(el.duration) && el.duration > 0)
            setDuration(el.duration)
        }}
        onTimeUpdate={e => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={handleEnded}
        onError={() => updatePlaying(false)}
      />

      {visible && !sheetOpen && (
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
            <button
              type="button"
              onClick={() => {
                const audio = audioRef.current
                if (audio) {
                  setCurrentTime(audio.currentTime)
                  if (Number.isFinite(audio.duration) && audio.duration > 0)
                    setDuration(audio.duration)
                }
                setSheetOpen(true)
              }}
              aria-label={`展开歌词：${currentTrack.title}`}
              className="flex min-w-0 flex-1 cursor-pointer items-center rounded-full py-1 text-left transition-opacity hover:opacity-85 active:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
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
            </button>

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

      <MusicLyricsSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        track={currentTrack}
        hasMultiple={hasMultiple}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        lines={lyricLines}
        loading={lyricsLoading}
        onTogglePlay={handleTogglePlay}
        onPrev={handlePrev}
        onNext={handleNext}
        onSeek={handleSeek}
      />
    </>,
    document.body,
  )
}
