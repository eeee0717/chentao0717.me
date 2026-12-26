export interface LyricWord {
  text: string
  start: number
  end: number
}

export interface LyricLine {
  time: number
  end?: number
  text: string
  translation?: string
  words?: LyricWord[]
}

export interface InterludeState {
  active: boolean
  progress: number
  beforeIndex: number
}

const OFFSET_RE = /^\[offset:\s*([+-]?\d+)\s*\]$/i
const TIME_TAG_RE = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g
const WORD_TAG_RE = /<(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?>/g
const META_TAG_RE = /^\[[a-z]+:.*\]$/i

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function parseTimestamp(
  minutesRaw: string,
  secondsRaw: string,
  fracRaw: string | undefined,
  offsetSec: number,
): number {
  const minutes = Number.parseInt(minutesRaw, 10)
  const seconds = Number.parseInt(secondsRaw, 10)
  const frac = Number.parseInt((fracRaw ?? '0').padEnd(3, '0').slice(0, 3), 10) / 1000
  return Math.max(0, minutes * 60 + seconds + frac - offsetSec)
}

/**
 * Parses standard LRC and Enhanced LRC (`<mm:ss.xxx>word`) synced lyrics while
 * keeping explicit empty timestamp lines as interlude markers for Apple
 * Music-style breathing dots and pairing same-timestamp bilingual lines.
 */
export function parseLrc(raw: string): LyricLine[] {
  const lines = raw.replace(/\r\n?/g, '\n').split('\n')
  let offsetSec = 0
  const parsed: Array<{
    time: number
    end?: number
    text: string
    words?: LyricWord[]
    order: number
  }> = []
  let order = 0

  for (const rawLine of lines) {
    const trimmed = rawLine.trim()
    if (!trimmed)
      continue

    const offsetMatch = trimmed.match(OFFSET_RE)
    if (offsetMatch) {
      offsetSec = Number.parseInt(offsetMatch[1], 10) / 1000
      continue
    }

    const tags = [...trimmed.matchAll(TIME_TAG_RE)]
    if (tags.length === 0) {
      if (META_TAG_RE.test(trimmed))
        continue
      continue
    }

    const rawBody = trimmed.replace(TIME_TAG_RE, '').replace(/^ /, '')
    const wordMatches = [...rawBody.matchAll(WORD_TAG_RE)]
    const hasWordTags = wordMatches.length > 0

    let text = rawBody.trim()
    let words: LyricWord[] | undefined
    let lineEnd: number | undefined

    if (hasWordTags) {
      const parsedWords: LyricWord[] = []
      for (let k = 0; k < wordMatches.length; k++) {
        const match = wordMatches[k]
        const start = parseTimestamp(match[1], match[2], match[3], offsetSec)
        const matchEnd = (match.index ?? 0) + match[0].length
        const nextMatch = wordMatches[k + 1]
        const nextMatchStart = nextMatch ? (nextMatch.index ?? rawBody.length) : rawBody.length
        const segText = rawBody.slice(matchEnd, nextMatchStart)

        if (segText === '')
          continue

        const nextTagTime = nextMatch
          ? parseTimestamp(nextMatch[1], nextMatch[2], nextMatch[3], offsetSec)
          : undefined
        const end = nextTagTime !== undefined
          ? Math.max(start + 0.04, nextTagTime)
          : Number.NaN
        parsedWords.push({ text: segText, start, end })
      }

      if (parsedWords.length > 0) {
        words = parsedWords
        text = parsedWords.map(w => w.text).join('').trim()
        const lastEnd = parsedWords[parsedWords.length - 1].end
        if (Number.isFinite(lastEnd))
          lineEnd = lastEnd
      }
      else {
        text = ''
      }
    }

    for (const match of tags) {
      const time = parseTimestamp(match[1], match[2], match[3], offsetSec)
      parsed.push({ time, end: lineEnd, text, words, order: order++ })
    }
  }

  parsed.sort((a, b) => a.time - b.time || a.order - b.order)

  const collapsed: LyricLine[] = []
  for (const item of parsed) {
    const prev = collapsed[collapsed.length - 1]
    if (item.text === '' && (!prev || prev.text === ''))
      continue
    if (
      item.text !== ''
      && prev
      && prev.text !== ''
      && !prev.translation
      && Math.abs(item.time - prev.time) < 0.005
    ) {
      prev.translation = item.text
      continue
    }
    const nextLine: LyricLine = { time: item.time, text: item.text }
    if (item.end !== undefined)
      nextLine.end = item.end
    if (item.words)
      nextLine.words = item.words
    collapsed.push(nextLine)
  }

  while (collapsed.length > 0 && collapsed[collapsed.length - 1].text === '')
    collapsed.pop()

  // Post-pass: resolve any open-ended final word timestamp on word-timed lines.
  for (let i = 0; i < collapsed.length; i++) {
    const line = collapsed[i]
    if (!line.words || line.words.length === 0)
      continue
    const lastWord = line.words[line.words.length - 1]
    if (!Number.isFinite(lastWord.end)) {
      const nextTextIdx = findNextTextIndex(collapsed, i + 1)
      const nextTextLineTime = nextTextIdx !== -1 ? collapsed[nextTextIdx].time : undefined
      lastWord.end = Math.max(
        lastWord.start + 0.08,
        Math.min(nextTextLineTime ?? lastWord.start + 0.6, lastWord.start + 0.6),
      )
      line.end = lastWord.end
    }
  }

  return collapsed
}

/**
 * Finds the active lyric line index for the given playback time (seconds).
 */
export function findActiveLyricIndex(lines: LyricLine[], currentTime: number): number {
  let active = -1
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].time <= currentTime + 0.08)
      active = i
    else
      break
  }
  return active
}

function findNextTextIndex(lines: LyricLine[], startIndex: number): number {
  for (let i = startIndex; i < lines.length; i++) {
    if (lines[i].text !== '')
      return i
  }
  return -1
}

/**
 * Detects intro, blank-marker, and long instrumental interludes to display
 * three progressive breathing dots before the upcoming lyric line.
 */
export function getInterludeState(
  lines: LyricLine[],
  activeIndex: number,
  currentTime: number,
): InterludeState {
  if (lines.length === 0)
    return { active: false, progress: 0, beforeIndex: -1 }

  if (activeIndex === -1) {
    const firstIdx = findNextTextIndex(lines, 0)
    if (firstIdx === -1)
      return { active: false, progress: 0, beforeIndex: -1 }
    const firstTime = lines[firstIdx].time
    if (firstTime >= 4) {
      return {
        active: true,
        progress: clamp01(currentTime / firstTime),
        beforeIndex: firstIdx,
      }
    }
    return { active: false, progress: 0, beforeIndex: -1 }
  }

  const currentLine = lines[activeIndex]
  const nextIdx = findNextTextIndex(lines, activeIndex + 1)
  if (nextIdx === -1)
    return { active: false, progress: 0, beforeIndex: -1 }

  const nextTime = lines[nextIdx].time

  if (currentLine.text === '') {
    const gap = nextTime - currentLine.time
    if (gap >= 2.5) {
      return {
        active: true,
        progress: clamp01((currentTime - currentLine.time) / gap),
        beforeIndex: nextIdx,
      }
    }
    return { active: false, progress: 0, beforeIndex: -1 }
  }

  if (typeof currentLine.end === 'number') {
    const afterEndGap = nextTime - currentLine.end
    if (afterEndGap >= 3.5 && currentTime >= currentLine.end + 0.5 && nextTime - currentTime >= 0.8) {
      const start = currentLine.end + 0.5
      return {
        active: true,
        progress: clamp01((currentTime - start) / (nextTime - start)),
        beforeIndex: nextIdx,
      }
    }
    return { active: false, progress: 0, beforeIndex: -1 }
  }

  const gap = nextTime - currentLine.time
  if (gap >= 8 && currentTime >= currentLine.time + 4.5 && nextTime - currentTime >= 1.2) {
    const start = currentLine.time + 4.5
    return {
      active: true,
      progress: clamp01((currentTime - start) / (nextTime - start)),
      beforeIndex: nextIdx,
    }
  }

  return { active: false, progress: 0, beforeIndex: -1 }
}

/**
 * Formats playback seconds as `m:ss`, guarding invalid or negative values.
 */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0)
    return '0:00'
  const total = Math.floor(seconds)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}
