export const SOCIAL_CARD_WIDTH = 1200
export const SOCIAL_CARD_HEIGHT = 630

export type SocialCardTemplateId = 'ticket' | 'zine' | 'terminal' | 'split'
export type SocialCardThemeId = 'electric' | 'acid' | 'poster'
export type SocialCardMode = 'share' | 'og'

export const SOCIAL_CARD_TEMPLATES: Array<{ id: SocialCardTemplateId, label: string }> = [
  { id: 'ticket', label: 'V1 · Ticket' },
  { id: 'zine', label: 'V2 · Zine' },
  { id: 'terminal', label: 'V3 · Terminal' },
  { id: 'split', label: 'V4 · Split' },
]

export interface SocialCardTheme {
  id: SocialCardThemeId
  label: string
  swatch: string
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

export const SOCIAL_CARD_THEMES: Record<SocialCardThemeId, SocialCardTheme> = {
  electric: {
    id: 'electric',
    label: 'Electric',
    swatch: '#5294FF',
    canvasBg: '#5294FF',
    dotColor: 'rgba(0, 0, 0, 0.22)',
    sheetBg: '#FFFDF5',
    sheetText: '#0B0D12',
    sheetMuted: '#3E4656',
    border: '#000000',
    shadow: '#000000',
    chromeBg: '#FACC00',
    chromeText: '#000000',
    railBg: '#05E17A',
    railText: '#000000',
    accentBar: '#5294FF',
    badgeBg: '#000000',
    badgeText: '#FACC00',
    langBg: '#FF4D50',
    langText: '#FFFFFF',
  },
  acid: {
    id: 'acid',
    label: 'Acid',
    swatch: '#05E17A',
    canvasBg: '#0B0E14',
    dotColor: 'rgba(5, 225, 122, 0.28)',
    sheetBg: '#161B26',
    sheetText: '#F8FAFC',
    sheetMuted: '#B6C0D2',
    border: '#000000',
    shadow: '#05E17A',
    chromeBg: '#05E17A',
    chromeText: '#000000',
    railBg: '#FACC00',
    railText: '#000000',
    accentBar: '#05E17A',
    badgeBg: '#000000',
    badgeText: '#05E17A',
    langBg: '#5294FF',
    langText: '#000000',
  },
  poster: {
    id: 'poster',
    label: 'Poster',
    swatch: '#FACC00',
    canvasBg: '#FACC00',
    dotColor: 'rgba(0, 0, 0, 0.22)',
    sheetBg: '#FFFFFF',
    sheetText: '#000000',
    sheetMuted: '#3F3F46',
    border: '#000000',
    shadow: '#000000',
    chromeBg: '#FF4D50',
    chromeText: '#FFFFFF',
    railBg: '#5294FF',
    railText: '#000000',
    accentBar: '#FF4D50',
    badgeBg: '#000000',
    badgeText: '#FFFFFF',
    langBg: '#05E17A',
    langText: '#000000',
  },
}

export const SOCIAL_CARD_THEME_LIST: SocialCardTheme[] = [
  SOCIAL_CARD_THEMES.electric,
  SOCIAL_CARD_THEMES.acid,
  SOCIAL_CARD_THEMES.poster,
]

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
