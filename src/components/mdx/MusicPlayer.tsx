import type { CSSProperties, Ref } from 'react'
import { Glass } from 'glisse'
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MusicLyricsSheet } from './MusicLyricsSheet'
import type { LyricLine } from '@/lib/lrc'
import { parseLrc } from '@/lib/lrc'
import { cn } from '@/lib/utils'

const lrcCache = new Map<string, LyricLine[]>()

type DeckIndex = 0 | 1

interface DeckAudioNodes {
  source: MediaElementAudioSourceNode
  filter: BiquadFilterNode
  gain: GainNode
}

interface MixSession {
  outDeck: DeckIndex
  inDeck: DeckIndex
  outIndex: number
  inIndex: number
  startMs: number
  durationMs: number
  switched: boolean
  rafId: number
  fromCover?: string
  toCover?: string
}

export interface AutoMixVisualState {
  active: boolean
  progress: number
  fromCover?: string
  toCover?: string
}

export interface MusicTrack {
  title: string
  artist: string
  src: string
  cover?: string
  lyrics?: string
  note?: string | string[]
  noteDuration?: number
  mixOutAt?: number
  mixInAt?: number
  crossfadeSec?: number
}

export interface MusicPlayerHandle {
  play: () => void
  pause: () => void
  toggle: () => void
  playTracks: (nextTracks: MusicTrack[], options?: { loop?: boolean }) => void
  tryAutoPlayTracks: (nextTracks: MusicTrack[], options?: { loop?: boolean }) => Promise<boolean>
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
  usePortal?: boolean
  onPlayingChange?: (playing: boolean) => void
  onTrackChange?: (track: MusicTrack, index: number) => void
  onSheetOpenChange?: (open: boolean) => void
  variant?: 'regular' | 'clear'
  interactive?: boolean
  glassStyle?: CSSProperties
  className?: string
  ref?: Ref<MusicPlayerHandle>
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function shouldUseWebAudio(): boolean {
  if (typeof navigator === 'undefined')
    return false
  const ua = navigator.userAgent
  // Safari / iOS WebKit has persistent MediaElementAudioSourceNode silence bugs
  // on empty-src binding or src reassignment, plus silent-switch muting on iOS.
  const isWebKitSafari = /AppleWebKit/i.test(ua)
    && !/Chrome|Chromium|Edg|OPR|Firefox|FxiOS/i.test(ua)
  const isIOS = /iPad|iPhone|iPod/i.test(ua)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  return !isWebKitSafari && !isIOS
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
 * Floating iOS 26 Liquid Glass mini music player with dual-deck Web Audio AutoMix
 * (equal-power crossfade, gentle low-pass filter sweep, cover dissolve, and Dawn glow).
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
  usePortal = true,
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
  const [mixVisual, setMixVisual] = useState<AutoMixVisualState | null>(null)

  const deck0Ref = useRef<HTMLAudioElement | null>(null)
  const deck1Ref = useRef<HTMLAudioElement | null>(null)
  const activeDeckRef = useRef<DeckIndex>(0)
  const loadedSrcRef = useRef<[string | null, string | null]>([null, null])
  const pendingSeekRef = useRef<[number | null, number | null]>([null, null])
  const audioCtxRef = useRef<AudioContext | null>(null)
  const deckNodesRef = useRef<[DeckAudioNodes | null, DeckAudioNodes | null]>([null, null])
  const standbyUnlockedRef = useRef(false)
  const unlockingDeckRef = useRef<DeckIndex | null>(null)
  const mixRef = useRef<MixSession | null>(null)
  const failedMixKeyRef = useRef<string | null>(null)
  const playAttemptIdRef = useRef(0)
  const lastSwitchMsRef = useRef(0)

  const playlistRef = useRef(playlist)
  const safeIndex = playlist.length > 0 ? Math.min(currentIndex, playlist.length - 1) : 0
  const safeIndexRef = useRef(safeIndex)
  const loopRef = useRef(loop)
  const onPlayingChangeRef = useRef(onPlayingChange)
  const onTrackChangeRef = useRef(onTrackChange)
  const onSheetOpenChangeRef = useRef(onSheetOpenChange)

  playlistRef.current = playlist
  safeIndexRef.current = safeIndex
  loopRef.current = loop

  const currentTrack = playlist[safeIndex]
  const hasMultiple = playlist.length > 1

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

  const getDeckEl = useCallback((deckIdx: DeckIndex): HTMLAudioElement | null => {
    return deckIdx === 0 ? deck0Ref.current : deck1Ref.current
  }, [])

  const getActiveAudio = useCallback((): HTMLAudioElement | null => {
    return getDeckEl(activeDeckRef.current)
  }, [getDeckEl])

  const updatePlaying = useCallback((nextPlaying: boolean) => {
    setIsPlaying(nextPlaying)
    onPlayingChangeRef.current?.(nextPlaying)
  }, [])

  const setDeckMix = useCallback((deckIdx: DeckIndex, gain: number, filterHz = 20000) => {
    const safeGain = clamp01(gain)
    const el = getDeckEl(deckIdx)
    const nodes = deckNodesRef.current[deckIdx]
    const ctx = audioCtxRef.current
    if (nodes && ctx) {
      // HTMLAudioElement.volume scales the stream before MediaElementAudioSourceNode.
      if (el && el.volume !== 1)
        el.volume = 1
      if (el && safeGain > 0 && el.muted)
        el.muted = false
      const now = ctx.currentTime
      nodes.gain.gain.cancelScheduledValues(now)
      nodes.gain.gain.setValueAtTime(safeGain, now)
      nodes.filter.frequency.cancelScheduledValues(now)
      nodes.filter.frequency.setValueAtTime(Math.max(200, Math.min(20000, filterHz)), now)
    }
    else if (el) {
      el.volume = safeGain
      if (safeGain > 0 && el.muted)
        el.muted = false
    }
  }, [getDeckEl])

  const ensureAudioGraph = useCallback((fromUserGesture = false) => {
    if (typeof window === 'undefined' || !shouldUseWebAudio())
      return null

    const deck0 = deck0Ref.current
    const deck1 = deck1Ref.current
    if (!deck0 || !deck1)
      return null

    try {
      let ctx = audioCtxRef.current
      if (!ctx) {
        // Creating AudioContext without a user gesture hijacks audio into a suspended context.
        if (!fromUserGesture)
          return null
        const AudioCtx = window.AudioContext
          ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!AudioCtx)
          return null
        ctx = new AudioCtx()
        audioCtxRef.current = ctx
      }

      const decks: Array<[DeckIndex, HTMLAudioElement]> = [[0, deck0], [1, deck1]]
      for (const [idx, el] of decks) {
        if (el.volume !== 1)
          el.volume = 1
        if (el.muted)
          el.muted = false
        if (deckNodesRef.current[idx])
          continue
        const source = ctx.createMediaElementSource(el)
        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 20000
        filter.Q.value = 0.7
        const gain = ctx.createGain()
        gain.gain.value = idx === activeDeckRef.current ? 1 : 0
        source.connect(filter)
        filter.connect(gain)
        gain.connect(ctx.destination)
        deckNodesRef.current[idx] = { source, filter, gain }
      }

      if (ctx.state !== 'running')
        ctx.resume().catch(() => {})

      return ctx
    }
    catch {
      return null
    }
  }, [])

  const applyDeckSeek = useCallback((deckIdx: DeckIndex, seconds: number) => {
    const el = getDeckEl(deckIdx)
    if (!el)
      return
    const target = Math.max(0, seconds)
    if (el.readyState >= 1) {
      pendingSeekRef.current[deckIdx] = null
      try {
        el.currentTime = target
      }
      catch {
        pendingSeekRef.current[deckIdx] = target
      }
    }
    else {
      pendingSeekRef.current[deckIdx] = target
    }
  }, [getDeckEl])

  const cancelMix = useCallback((keepDeck: DeckIndex = activeDeckRef.current) => {
    const session = mixRef.current
    if (session) {
      cancelAnimationFrame(session.rafId)
      mixRef.current = null
      setMixVisual(null)
    }

    const otherDeck: DeckIndex = keepDeck === 0 ? 1 : 0
    const otherEl = getDeckEl(otherDeck)
    if (otherEl && !otherEl.paused && (session !== null || unlockingDeckRef.current !== otherDeck))
      otherEl.pause()
    setDeckMix(otherDeck, 0, 20000)
    setDeckMix(keepDeck, 1, 20000)
  }, [getDeckEl, setDeckMix])

  const startAutoMix = useCallback((outIndex: number, inIndex: number) => {
    const list = playlistRef.current
    const outTrack = list[outIndex]
    const inTrack = list[inIndex]
    if (!outTrack || !inTrack || mixRef.current)
      return

    const outDeck = activeDeckRef.current
    const inDeck: DeckIndex = outDeck === 0 ? 1 : 0
    const outEl = getDeckEl(outDeck)
    const inEl = getDeckEl(inDeck)
    if (!outEl || !inEl)
      return

    const durationSec = Math.max(0.5, outTrack.crossfadeSec ?? 3.5)
    const enterAt = Math.max(0, inTrack.mixInAt ?? 0)

    ensureAudioGraph(false)
    if (loadedSrcRef.current[inDeck] !== inTrack.src) {
      loadedSrcRef.current[inDeck] = inTrack.src
      inEl.src = inTrack.src
    }
    applyDeckSeek(inDeck, enterAt)
    inEl.muted = false
    setDeckMix(inDeck, 0, 7000)

    const session: MixSession = {
      outDeck,
      inDeck,
      outIndex,
      inIndex,
      startMs: 0,
      durationMs: durationSec * 1000,
      switched: false,
      rafId: 0,
      fromCover: outTrack.cover,
      toCover: inTrack.cover,
    }
    mixRef.current = session
    setMixVisual({
      active: true,
      progress: 0,
      fromCover: outTrack.cover,
      toCover: inTrack.cover,
    })

    const abortMix = () => {
      if (mixRef.current !== session)
        return
      cancelAnimationFrame(session.rafId)
      mixRef.current = null
      failedMixKeyRef.current = outTrack.src
      setMixVisual(null)
      if (!inEl.paused)
        inEl.pause()
      setDeckMix(inDeck, 0, 20000)
      setDeckMix(outDeck, 1, 20000)
      if (outEl.ended || outEl.paused)
        updatePlaying(false)
    }

    const tick = () => {
      if (mixRef.current !== session)
        return

      const u = clamp01((performance.now() - session.startMs) / session.durationMs)
      const outGain = Math.cos(u * Math.PI * 0.5)
      const inGain = Math.sin(u * Math.PI * 0.5)
      const outFreq = 18000 * (2200 / 18000) ** (u * u)
      const inFreq = 7000 + (20000 - 7000) * Math.min(1, u * 1.6)

      setDeckMix(outDeck, outGain, outFreq)
      setDeckMix(inDeck, inGain, inFreq)
      setMixVisual({
        active: true,
        progress: u,
        fromCover: session.fromCover,
        toCover: session.toCover,
      })

      if (!session.switched && u >= 0.45) {
        session.switched = true
        activeDeckRef.current = inDeck
        safeIndexRef.current = inIndex
        failedMixKeyRef.current = null
        setCurrentIndex(inIndex)
        setCurrentTime(inEl.currentTime)
        if (Number.isFinite(inEl.duration) && inEl.duration > 0)
          setDuration(inEl.duration)
        else
          setDuration(0)
        updatePlaying(true)
      }

      if (u >= 1) {
        mixRef.current = null
        activeDeckRef.current = inDeck
        outEl.pause()
        // Rewind finished outgoing deck so later reuse never fires a stale ended/mix trigger.
        applyDeckSeek(outDeck, 0)
        inEl.muted = false
        setDeckMix(outDeck, 0, 20000)
        setDeckMix(inDeck, 1, 20000)
        setMixVisual(null)
        return
      }

      session.rafId = requestAnimationFrame(tick)
    }

    const playPromise = inEl.play()
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (mixRef.current !== session)
            return
          if (audioCtxRef.current && audioCtxRef.current.state !== 'running')
            audioCtxRef.current.resume().catch(() => {})
          inEl.muted = false
          session.startMs = performance.now()
          session.rafId = requestAnimationFrame(tick)
        })
        .catch(() => {
          abortMix()
        })
    }
    else {
      session.startMs = performance.now()
      session.rafId = requestAnimationFrame(tick)
    }
  }, [applyDeckSeek, ensureAudioGraph, getDeckEl, setDeckMix, updatePlaying])

  const maybeTriggerAutoMix = useCallback((el: HTMLAudioElement) => {
    const activeDeck = activeDeckRef.current
    if (mixRef.current || el.paused || el.seeking || el.readyState < 2)
      return
    if (pendingSeekRef.current[activeDeck] !== null)
      return
    if (performance.now() - lastSwitchMsRef.current < 1500)
      return
    const list = playlistRef.current
    if (list.length <= 1)
      return
    const idx = safeIndexRef.current
    const track = list[idx]
    if (!track || track.mixOutAt === undefined || failedMixKeyRef.current === track.src)
      return
    if (loadedSrcRef.current[activeDeck] !== track.src)
      return
    const hasNext = idx < list.length - 1
    if (!hasNext && !loopRef.current)
      return
    if (el.currentTime >= track.mixOutAt)
      startAutoMix(idx, (idx + 1) % list.length)
  }, [startAutoMix])

  useEffect(() => {
    setMounted(true)
    return () => {
      const session = mixRef.current
      if (session) {
        cancelAnimationFrame(session.rafId)
        mixRef.current = null
      }
      deck0Ref.current?.pause()
      deck1Ref.current?.pause()
      audioCtxRef.current?.close().catch(() => {})
      audioCtxRef.current = null
      deckNodesRef.current = [null, null]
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
    const audio = getActiveAudio()
    const trackSrc = currentTrack?.src ?? null
    if (!audio || !trackSrc)
      return

    const activeDeck = activeDeckRef.current
    if (loadedSrcRef.current[activeDeck] !== trackSrc) {
      loadedSrcRef.current[activeDeck] = trackSrc
      audio.src = trackSrc
    }
  }, [mounted, currentTrack?.src, getActiveAudio])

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

  // 60fps lyric sweep sync while sheet is open & playing.
  useEffect(() => {
    if (!sheetOpen || !isPlaying)
      return

    let rafId = 0
    const tick = () => {
      const audio = getActiveAudio()
      if (audio) {
        const next = audio.currentTime
        setCurrentTime(prev => (next !== prev ? next : prev))
        if (Number.isFinite(audio.duration) && audio.duration > 0)
          setDuration(prev => (prev === audio.duration ? prev : audio.duration))
        maybeTriggerAutoMix(audio)
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [sheetOpen, isPlaying, getActiveAudio, maybeTriggerAutoMix])

  // Reliable AutoMix trigger polling while playing with the lyrics sheet closed.
  useEffect(() => {
    if (!isPlaying || !hasMultiple || currentTrack?.mixOutAt === undefined)
      return

    const timer = window.setInterval(() => {
      const audio = getActiveAudio()
      if (audio)
        maybeTriggerAutoMix(audio)
    }, 200)

    return () => window.clearInterval(timer)
  }, [isPlaying, hasMultiple, currentTrack?.mixOutAt, getActiveAudio, maybeTriggerAutoMix])

  const unlockStandbyDeck = useCallback(() => {
    if (standbyUnlockedRef.current || unlockingDeckRef.current !== null || playlistRef.current.length <= 1)
      return
    const nextIdx = (safeIndexRef.current + 1) % playlistRef.current.length
    const nextTrack = playlistRef.current[nextIdx]
    const standbyDeck: DeckIndex = activeDeckRef.current === 0 ? 1 : 0
    const standbyEl = getDeckEl(standbyDeck)
    if (!nextTrack || !standbyEl)
      return

    standbyUnlockedRef.current = true
    unlockingDeckRef.current = standbyDeck
    if (loadedSrcRef.current[standbyDeck] !== nextTrack.src) {
      loadedSrcRef.current[standbyDeck] = nextTrack.src
      standbyEl.src = nextTrack.src
    }
    setDeckMix(standbyDeck, 0, 20000)
    // Mute during silent unlock so iOS Safari (where volume is read-only) emits zero blip.
    standbyEl.muted = true

    const p = standbyEl.play()
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (unlockingDeckRef.current === standbyDeck)
          unlockingDeckRef.current = null
        if (!mixRef.current && standbyDeck !== activeDeckRef.current) {
          standbyEl.pause()
          standbyEl.muted = false
          applyDeckSeek(standbyDeck, nextTrack.mixInAt ?? 0)
        }
        else {
          standbyEl.muted = false
        }
      }).catch(() => {
        if (unlockingDeckRef.current === standbyDeck)
          unlockingDeckRef.current = null
        if (standbyDeck !== activeDeckRef.current)
          standbyUnlockedRef.current = false
        standbyEl.muted = false
      })
    }
    else {
      if (unlockingDeckRef.current === standbyDeck)
        unlockingDeckRef.current = null
      if (!mixRef.current && standbyDeck !== activeDeckRef.current) {
        standbyEl.pause()
        applyDeckSeek(standbyDeck, nextTrack.mixInAt ?? 0)
      }
      standbyEl.muted = false
    }
  }, [applyDeckSeek, getDeckEl, setDeckMix])

  const handlePlay = useCallback(() => {
    const audio = getActiveAudio()
    const track = playlistRef.current[safeIndexRef.current]
    if (!audio || !track)
      return
    const attemptId = ++playAttemptIdRef.current
    ensureAudioGraph(true)
    const activeDeck = activeDeckRef.current
    if (loadedSrcRef.current[activeDeck] !== track.src) {
      loadedSrcRef.current[activeDeck] = track.src
      audio.src = track.src
    }
    audio.muted = false
    setDeckMix(activeDeck, 1, 20000)
    const playPromise = audio.play()
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (playAttemptIdRef.current !== attemptId || activeDeckRef.current !== activeDeck)
            return
          if (Number.isFinite(audio.duration) && audio.duration > 0)
            setDuration(audio.duration)
          updatePlaying(true)
        })
        .catch(() => {
          if (playAttemptIdRef.current === attemptId && activeDeckRef.current === activeDeck)
            updatePlaying(false)
        })
    }
    unlockStandbyDeck()
  }, [ensureAudioGraph, getActiveAudio, setDeckMix, unlockStandbyDeck, updatePlaying])

  const handlePause = useCallback(() => {
    playAttemptIdRef.current += 1
    cancelMix(activeDeckRef.current)
    getActiveAudio()?.pause()
  }, [cancelMix, getActiveAudio])

  const handleTogglePlay = useCallback(() => {
    const audio = getActiveAudio()
    if (!audio)
      return

    if (audio.paused && !mixRef.current)
      handlePlay()
    else
      handlePause()
  }, [getActiveAudio, handlePlay, handlePause])

  const playTracks = useCallback((nextTracks: MusicTrack[], options?: { loop?: boolean }) => {
    if (nextTracks.length === 0)
      return

    const attemptId = ++playAttemptIdRef.current
    lastSwitchMsRef.current = performance.now()
    const firstTrack = nextTracks[0]
    playlistRef.current = nextTracks
    safeIndexRef.current = 0
    if (options?.loop !== undefined)
      loopRef.current = options.loop

    const activeDeck = activeDeckRef.current
    // Initialize Web Audio before cancelMix so standby deck volume is not stuck at 0.
    ensureAudioGraph(true)
    cancelMix(activeDeck)
    failedMixKeyRef.current = null
    setCurrentIndex(0)
    setCurrentTime(0)

    const audio = getDeckEl(activeDeck)
    if (!audio) {
      setDuration(0)
      return
    }

    if (loadedSrcRef.current[activeDeck] !== firstTrack.src) {
      loadedSrcRef.current[activeDeck] = firstTrack.src
      audio.src = firstTrack.src
    }
    applyDeckSeek(activeDeck, 0)
    setDuration(Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0)
    audio.muted = false
    setDeckMix(activeDeck, 1, 20000)

    // Trigger play synchronously inside the user gesture for iOS Safari / WeChat.
    const playPromise = audio.play()
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (playAttemptIdRef.current !== attemptId || activeDeckRef.current !== activeDeck)
            return
          if (Number.isFinite(audio.duration) && audio.duration > 0)
            setDuration(audio.duration)
          updatePlaying(true)
        })
        .catch(() => {
          if (playAttemptIdRef.current === attemptId && activeDeckRef.current === activeDeck)
            updatePlaying(false)
        })
    }
    unlockStandbyDeck()
  }, [applyDeckSeek, cancelMix, ensureAudioGraph, getDeckEl, setDeckMix, unlockStandbyDeck, updatePlaying])

  const tryAutoPlayTracks = useCallback(async (nextTracks: MusicTrack[], options?: { loop?: boolean }): Promise<boolean> => {
    if (nextTracks.length === 0)
      return false

    const attemptId = ++playAttemptIdRef.current
    lastSwitchMsRef.current = performance.now()
    const activeDeck = activeDeckRef.current
    let audio = getDeckEl(activeDeck)
    if (!audio) {
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
      if (playAttemptIdRef.current !== attemptId)
        return false
      audio = getDeckEl(activeDeck)
    }
    if (!audio)
      return false

    const firstTrack = nextTracks[0]
    if (loadedSrcRef.current[activeDeck] !== firstTrack.src) {
      loadedSrcRef.current[activeDeck] = firstTrack.src
      audio.src = firstTrack.src
    }
    applyDeckSeek(activeDeck, 0)
    audio.muted = false
    audio.volume = 1

    try {
      // Do not create AudioContext before play() succeeds so blocked autoplay emits zero warnings.
      await audio.play()
    }
    catch {
      return false
    }

    if (playAttemptIdRef.current !== attemptId)
      return false

    playlistRef.current = nextTracks
    safeIndexRef.current = 0
    if (options?.loop !== undefined)
      loopRef.current = options.loop

    ensureAudioGraph(false)
    cancelMix(activeDeck)
    failedMixKeyRef.current = null
    setCurrentIndex(0)
    setCurrentTime(audio.currentTime)
    setDuration(Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0)
    setDeckMix(activeDeck, 1, 20000)
    updatePlaying(true)
    unlockStandbyDeck()
    return true
  }, [applyDeckSeek, cancelMix, ensureAudioGraph, getDeckEl, setDeckMix, unlockStandbyDeck, updatePlaying])

  useImperativeHandle(ref, () => ({
    play: handlePlay,
    pause: handlePause,
    toggle: handleTogglePlay,
    playTracks,
    tryAutoPlayTracks,
  }), [handlePlay, handlePause, handleTogglePlay, playTracks, tryAutoPlayTracks])

  const switchToIndex = useCallback((nextIndex: number, autoPlay: boolean, fromUserGesture = true) => {
    const list = playlistRef.current
    const nextTrack = list[nextIndex]
    if (!nextTrack)
      return

    const attemptId = ++playAttemptIdRef.current
    lastSwitchMsRef.current = performance.now()
    const prevDeck = activeDeckRef.current
    const otherDeck: DeckIndex = prevDeck === 0 ? 1 : 0
    if (autoPlay)
      ensureAudioGraph(fromUserGesture)

    // Reuse the standby deck if it already has the target track loaded.
    const reuseOtherDeck = loadedSrcRef.current[otherDeck] === nextTrack.src
    const targetDeck: DeckIndex = reuseOtherDeck ? otherDeck : prevDeck

    if (reuseOtherDeck) {
      activeDeckRef.current = targetDeck
      cancelMix(targetDeck)
      const prevAudio = getDeckEl(prevDeck)
      if (prevAudio && !prevAudio.paused)
        prevAudio.pause()
      setDeckMix(prevDeck, 0, 20000)
    }
    else {
      cancelMix(prevDeck)
    }

    failedMixKeyRef.current = null
    safeIndexRef.current = nextIndex
    setCurrentIndex(nextIndex)
    setCurrentTime(0)

    const audio = getDeckEl(targetDeck)
    if (!audio) {
      setDuration(0)
      return
    }

    if ((!reuseOtherDeck && loadedSrcRef.current[targetDeck] !== nextTrack.src) || audio.error !== null) {
      loadedSrcRef.current[targetDeck] = nextTrack.src
      audio.src = nextTrack.src
    }
    applyDeckSeek(targetDeck, 0)
    setDuration(Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0)
    audio.muted = false
    setDeckMix(targetDeck, 1, 20000)

    // Trigger play synchronously inside the user gesture for iOS Safari / WeChat.
    if (autoPlay) {
      const playPromise = audio.play()
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (playAttemptIdRef.current !== attemptId || activeDeckRef.current !== targetDeck)
              return
            // Re-seek if iOS Safari ignored pre-play currentTime = 0 and resumed near the previous position.
            if (audio.currentTime > 5) {
              applyDeckSeek(targetDeck, 0)
              setCurrentTime(0)
            }
            if (Number.isFinite(audio.duration) && audio.duration > 0)
              setDuration(audio.duration)
            updatePlaying(true)
          })
          .catch(() => {
            if (playAttemptIdRef.current === attemptId && activeDeckRef.current === targetDeck)
              updatePlaying(false)
          })
      }
      if (!standbyUnlockedRef.current)
        unlockStandbyDeck()
    }
    else {
      audio.pause()
      updatePlaying(false)
    }
  }, [applyDeckSeek, cancelMix, ensureAudioGraph, getDeckEl, setDeckMix, unlockStandbyDeck, updatePlaying])

  const handlePrev = useCallback(() => {
    const list = playlistRef.current
    if (list.length <= 1)
      return
    const shouldPlay = isPlaying || Boolean(mixRef.current) || Boolean(getActiveAudio() && !getActiveAudio()!.paused)
    switchToIndex((safeIndexRef.current - 1 + list.length) % list.length, shouldPlay)
  }, [getActiveAudio, isPlaying, switchToIndex])

  const handleNext = useCallback(() => {
    const list = playlistRef.current
    if (list.length <= 1)
      return
    const shouldPlay = isPlaying || Boolean(mixRef.current) || Boolean(getActiveAudio() && !getActiveAudio()!.paused)
    switchToIndex((safeIndexRef.current + 1) % list.length, shouldPlay)
  }, [getActiveAudio, isPlaying, switchToIndex])

  const handleSeek = useCallback((seconds: number, autoPlay = false) => {
    const activeDeck = activeDeckRef.current
    if (mixRef.current !== null)
      cancelMix(activeDeck)
    const audio = getDeckEl(activeDeck)
    if (!audio)
      return
    const maxTime = Number.isFinite(audio.duration) && audio.duration > 0
      ? audio.duration
      : seconds
    const target = Math.min(maxTime, Math.max(0, seconds))
    const track = playlistRef.current[safeIndexRef.current]
    if (track?.mixOutAt !== undefined && target < track.mixOutAt)
      failedMixKeyRef.current = null
    applyDeckSeek(activeDeck, target)
    setCurrentTime(target)
    if (autoPlay && audio.paused) {
      const attemptId = ++playAttemptIdRef.current
      ensureAudioGraph(true)
      audio.muted = false
      setDeckMix(activeDeck, 1, 20000)
      const playPromise = audio.play()
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (playAttemptIdRef.current !== attemptId || activeDeckRef.current !== activeDeck)
              return
            if (Number.isFinite(audio.duration) && audio.duration > 0)
              setDuration(audio.duration)
            updatePlaying(true)
          })
          .catch(() => {
            if (playAttemptIdRef.current === attemptId && activeDeckRef.current === activeDeck)
              updatePlaying(false)
          })
      }
    }
    if (hasMultiple && !standbyUnlockedRef.current)
      unlockStandbyDeck()
  }, [applyDeckSeek, cancelMix, ensureAudioGraph, getDeckEl, hasMultiple, setDeckMix, unlockStandbyDeck, updatePlaying])

  const handleEnded = useCallback((deckIdx: DeckIndex) => {
    if (mixRef.current) {
      // Ignore ended event from outgoing deck during an active crossfade.
      if (deckIdx === mixRef.current.outDeck)
        return
    }
    if (deckIdx !== activeDeckRef.current)
      return

    const el = getDeckEl(deckIdx)
    if (!el || el.seeking || pendingSeekRef.current[deckIdx] !== null)
      return
    if (performance.now() - lastSwitchMsRef.current < 1500)
      return
    // Guard against spurious ended events right after switching decks on iOS Safari.
    if (!Number.isFinite(el.duration) || el.duration <= 1 || el.currentTime < el.duration - 2)
      return

    const list = playlistRef.current
    if (list.length <= 1) {
      if (!loopRef.current)
        updatePlaying(false)
      return
    }

    const idx = safeIndexRef.current
    const hasNext = idx < list.length - 1
    if (hasNext || loopRef.current)
      switchToIndex((idx + 1) % list.length, true, false)
    else
      updatePlaying(false)
  }, [getDeckEl, switchToIndex, updatePlaying])

  const createDeckHandlers = useCallback((deckIdx: DeckIndex) => ({
    onPlay: () => {
      if (deckIdx === activeDeckRef.current)
        updatePlaying(true)
    },
    onPlaying: () => {
      if (deckIdx === activeDeckRef.current)
        updatePlaying(true)
    },
    onPause: () => {
      const el = getDeckEl(deckIdx)
      if (deckIdx === activeDeckRef.current && !mixRef.current && el?.paused)
        updatePlaying(false)
    },
    onEmptied: () => {
      const el = getDeckEl(deckIdx)
      if (deckIdx === activeDeckRef.current && !mixRef.current && el?.paused)
        updatePlaying(false)
    },
    onLoadedMetadata: (e: React.SyntheticEvent<HTMLAudioElement>) => {
      const el = e.currentTarget
      const pending = pendingSeekRef.current[deckIdx]
      if (pending !== null) {
        pendingSeekRef.current[deckIdx] = null
        try {
          el.currentTime = pending
        }
        catch {
          // Ignore if element refuses seek.
        }
      }
      if (deckIdx === activeDeckRef.current && Number.isFinite(el.duration) && el.duration > 0)
        setDuration(el.duration)
    },
    onDurationChange: (e: React.SyntheticEvent<HTMLAudioElement>) => {
      const el = e.currentTarget
      if (deckIdx === activeDeckRef.current && Number.isFinite(el.duration) && el.duration > 0)
        setDuration(el.duration)
    },
    onTimeUpdate: (e: React.SyntheticEvent<HTMLAudioElement>) => {
      if (deckIdx !== activeDeckRef.current)
        return
      const el = e.currentTarget
      setCurrentTime(el.currentTime)
      if (Number.isFinite(el.duration) && el.duration > 0)
        setDuration(prev => (prev === el.duration ? prev : el.duration))
      if (!el.paused && !mixRef.current)
        updatePlaying(true)
      maybeTriggerAutoMix(el)
    },
    onEnded: () => handleEnded(deckIdx),
    onError: () => {
      if (deckIdx === activeDeckRef.current && !mixRef.current)
        updatePlaying(false)
    },
  }), [getDeckEl, handleEnded, maybeTriggerAutoMix, updatePlaying])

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
    setHandler('previoustrack', hasMultiple ? handlePrev : null)
    setHandler('nexttrack', hasMultiple ? handleNext : null)

    return () => {
      setHandler('play', null)
      setHandler('pause', null)
      setHandler('previoustrack', null)
      setHandler('nexttrack', null)
    }
  }, [mounted, currentTrack, hasMultiple, handleNext, handlePrev, handlePlay, handlePause])

  if (usePortal && !mounted)
    return null

  const isMixing = Boolean(mixVisual?.active)
  const mixP = mixVisual?.progress ?? 0
  const canDissolvePill = Boolean(isMixing && mixVisual?.fromCover && mixVisual?.toCover)

  const content = (
    <>
      <audio
        ref={deck0Ref}
        playsInline
        preload="metadata"
        loop={!hasMultiple && loop}
        {...createDeckHandlers(0)}
      />
      <audio
        ref={deck1Ref}
        playsInline
        preload="metadata"
        loop={false}
        {...createDeckHandlers(1)}
      />

      {mounted && currentTrack && visible && !sheetOpen && (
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
              'pointer-events-auto relative flex h-[48px] w-full max-w-[380px] items-center overflow-hidden pl-[14px] pr-2 select-none shadow-[0_8px_24px_rgb(0_0_0/0.12)] [--lg-glass:rgb(255_255_255/0.3)] [--lg-glass-clear:rgb(255_255_255/0.3)] dark:shadow-[0_10px_28px_rgb(0_0_0/0.4)] dark:[--lg-glass:rgb(24_24_28/0.3)] dark:[--lg-glass-clear:rgb(24_24_28/0.3)]',
              className,
            )}
          >
            {isMixing && (
              <span
                aria-hidden="true"
                className="am-pill-dawn pointer-events-none absolute inset-x-6 top-0 h-[1.5px] opacity-90"
              />
            )}

            <button
              type="button"
              onClick={() => {
                const audio = getActiveAudio()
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
              <div className="relative flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-black/[0.08] text-[var(--lg-foreground)] ring-1 ring-black/10 dark:bg-white/[0.12] dark:ring-white/15">
                {canDissolvePill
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
                        alt={currentTrack.title}
                        draggable={false}
                        className="absolute inset-0 size-full object-cover"
                        style={{ opacity: mixP }}
                      />
                    </>
                    )
                  : currentTrack.cover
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

      {mounted && currentTrack && (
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
          mixVisual={mixVisual}
          usePortal={usePortal}
          onTogglePlay={handleTogglePlay}
          onPrev={handlePrev}
          onNext={handleNext}
          onSeek={handleSeek}
        />
      )}
    </>
  )

  return usePortal ? createPortal(content, document.body) : content
}
