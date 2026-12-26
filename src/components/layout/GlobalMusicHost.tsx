import { useEffect, useRef, useSyncExternalStore } from 'react'
import type { MusicPlayerHandle } from '@/components/mdx/MusicPlayer'
import { MusicPlayer } from '@/components/mdx/MusicPlayer'
import { musicStore } from '@/lib/music-store'

/**
 * Site-wide persistent music player host mounted once inside BaseLayout via
 * `transition:persist="global-music-player"`. Keeps both Web Audio decks,
 * AutoMix transitions, mini pill, and lyrics sheet alive across Astro navigations.
 */
export function GlobalMusicHost() {
  const playerRef = useRef<MusicPlayerHandle | null>(null)
  const state = useSyncExternalStore(
    musicStore.subscribe,
    musicStore.getSnapshot,
    musicStore.getServerSnapshot,
  )

  useEffect(() => {
    const handle: MusicPlayerHandle = {
      play: () => playerRef.current?.play(),
      pause: () => playerRef.current?.pause(),
      toggle: () => playerRef.current?.toggle(),
      playTracks: (nextTracks, options) => playerRef.current?.playTracks(nextTracks, options),
      tryAutoPlayTracks: (nextTracks, options) => playerRef.current?.tryAutoPlayTracks(nextTracks, options) ?? Promise.resolve(false),
    }
    musicStore.registerHost(handle)
    return () => {
      musicStore.registerHost(null)
    }
  }, [])

  return (
    <MusicPlayer
      ref={playerRef}
      usePortal={false}
      tracks={state.tracks}
      loop={state.loop}
      variant={state.variant}
      visible={state.visible}
      onPlayingChange={musicStore.setPlaying}
      onTrackChange={musicStore.setActiveTrack}
      onSheetOpenChange={musicStore.setSheetOpen}
    />
  )
}
