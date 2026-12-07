export const SOCIAL_CARD_WIDTH = 1200
export const SOCIAL_CARD_HEIGHT = 630

export type SocialCardMode = 'share' | 'og'

export interface SocialCardTheme {
  canvasBg: string
  dotColor: string
  sheetBg: string
  sheetText: string
  sheetMuted: string
  border: string
  shadow: string
  chromeBg: string
  chromeText: string
  railBg: string
  railText: string
  accentBar: string
  badgeBg: string
  badgeText: string
  langBg: string
  langText: string
}

export const SOCIAL_CARD_THEME: SocialCardTheme = {
  canvasBg: '#00DC82',
  dotColor: 'rgba(0, 0, 0, 0.22)',
  sheetBg: '#FFFDF5',
  sheetText: '#0B0D12',
  sheetMuted: '#3E4656',
  border: '#000000',
  shadow: '#000000',
  chromeBg: '#FACC00',
  chromeText: '#000000',
  railBg: '#FF5E7E',
  railText: '#000000',
  accentBar: '#00DC82',
  badgeBg: '#000000',
  badgeText: '#FACC00',
  langBg: '#FF4D50',
  langText: '#FFFFFF',
}

export function getSocialCardTitleSize(title: string, hasSummary: boolean): number {
  let weightedLength = 0
  for (const ch of title)
    weightedLength += ch.charCodeAt(0) > 127 ? 1.7 : 1

  if (weightedLength <= 16)
    return hasSummary ? 56 : 62
  if (weightedLength <= 28)
    return hasSummary ? 48 : 54
  if (weightedLength <= 42)
    return hasSummary ? 42 : 46
  return 36
}

export function truncateWeightedText(text: string, maxWeightedChars: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim()
  let weight = 0
  let result = ''

  for (const ch of normalized) {
    const chWeight = ch.charCodeAt(0) > 127 ? 1.7 : 1
    if (weight + chWeight > maxWeightedChars)
      return `${result.trimEnd()}…`
    result += ch
    weight += chWeight
  }

  return normalized
}
