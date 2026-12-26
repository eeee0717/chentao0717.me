import type { MusicPlayerHandle, MusicTrack } from '@/components/mdx/MusicPlayer'

export interface GlobalMusicState {
  tracks: MusicTrack[]
  loop: boolean
  variant?: 'regular' | 'clear'
  visible: boolean
  isPlaying: boolean
  activeTrack: MusicTrack | null
  activeIndex: number
  sheetOpen: boolean
}

const INITIAL_STATE: GlobalMusicState = {
  tracks: [],
  loop: true,
  variant: undefined,
  visible: false,
  isPlaying: false,
  activeTrack: null,
  activeIndex: 0,
  sheetOpen: false,
}

let state: GlobalMusicState = INITIAL_STATE
let hostHandle: MusicPlayerHandle | null = null
const listeners = new Set<() => void>()
const shownNoteKeys = new Set<string>()
const seenGuideKeys = new Set<string>()

function emit() {
  for (const listener of listeners)
    listener()
}

function updateState(patch: Partial<GlobalMusicState>) {
  state = { ...state, ...patch }
  emit()
}

export const musicStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },

  getSnapshot(): GlobalMusicState {
    return state
  },

  getServerSnapshot(): GlobalMusicState {
    return INITIAL_STATE
  },

  registerHost(handle: MusicPlayerHandle | null) {
    hostHandle = handle
  },

  hasShownNote(key: string): boolean {
    return shownNoteKeys.has(key)
  },

  markNoteShown(key: string) {
    shownNoteKeys.add(key)
  },

  hasSeenGuide(key: string): boolean {
    return seenGuideKeys.has(key)
  },

  markGuideSeen(key: string) {
    seenGuideKeys.add(key)
  },

  activateAndPlay(
    tracks: MusicTrack[],
    options?: { loop?: boolean, variant?: 'regular' | 'clear' },
  ) {
    if (tracks.length === 0)
      return

    seenGuideKeys.add(tracks[0].src)

    const loop = options?.loop ?? true
    updateState({
      tracks,
      loop,
      variant: options?.variant,
      visible: true,
      activeTrack: tracks[0],
      activeIndex: 0,
    })

    // Trigger playback synchronously inside the user gesture for iOS Safari / WeChat.
    hostHandle?.playTracks(tracks, { loop })
  },

  play() {
    hostHandle?.play()
  },

  pause() {
    hostHandle?.pause()
  },

  toggle() {
    hostHandle?.toggle()
  },

  setPlaying(isPlaying: boolean) {
    if (state.isPlaying === isPlaying)
      return
    updateState({ isPlaying })
  },

  setActiveTrack(activeTrack: MusicTrack, activeIndex: number) {
    if (state.activeTrack?.src === activeTrack.src && state.activeIndex === activeIndex)
      return
    updateState({ activeTrack, activeIndex })
  },

  setSheetOpen(sheetOpen: boolean) {
    if (state.sheetOpen === sheetOpen)
      return
    updateState({ sheetOpen })
  },
}
