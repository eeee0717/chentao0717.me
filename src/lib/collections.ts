import { decode as decodeBlurhash } from 'blurhash'
import { parse as parseYaml } from 'yaml'
import coverBlurhashes from '@/data/collection-covers.json'
import collectionsRaw from '@/data/collections.yaml?raw'

export type CollectionStatus = 'completed' | 'in_progress' | 'wishlist'

export interface CollectionEntry {
  id: string
  year: string
  name: string
  displayName: string
  nameLines: string[]
  cover: string
  status: CollectionStatus
  startDate?: string
  endDate?: string
  dateLabel?: string
  rating?: number
  placeholderBg?: string
}

export interface CollectionYearGroup {
  year: string
  items: CollectionEntry[]
}

interface RawCollectionItem {
  name: string
  cover: string
  status?: CollectionStatus
  start_date?: string
  end_date?: string
  rating?: number
}

const blurhashMap = coverBlurhashes as Record<string, string>

function blurhashToCssGradient(hash?: string): string | undefined {
  if (!hash)
    return undefined

  try {
    const width = 4
    const height = 3
    const pixels = decodeBlurhash(hash, width, height)
    const rowColors: string[] = []

    for (let y = 0; y < height; y++) {
      let r = 0
      let g = 0
      let b = 0
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4
        r += pixels[idx]
        g += pixels[idx + 1]
        b += pixels[idx + 2]
      }
      rowColors.push(`rgb(${Math.round(r / width)}, ${Math.round(g / width)}, ${Math.round(b / width)})`)
    }

    return `linear-gradient(180deg, ${rowColors.join(', ')})`
  }
  catch {
    return undefined
  }
}

function stripYear(date: string, year: string): string {
  return date.startsWith(`${year}-`) ? date.slice(year.length + 1) : date
}

function formatCollectionDate(
  startDate: string | undefined,
  endDate: string | undefined,
  status: CollectionStatus,
  year: string,
): string | undefined {
  if (!startDate)
    return undefined

  if (status === 'completed' && endDate) {
    if (startDate === endDate)
      return stripYear(startDate, year)

    if (startDate.slice(0, 4) !== endDate.slice(0, 4))
      return `${startDate} – ${endDate}`

    return `${stripYear(startDate, year)} – ${stripYear(endDate, year)}`
  }

  return stripYear(startDate, year)
}

export function getCollectionsData(): {
  years: CollectionYearGroup[]
  totalCount: number
} {
  const parsed = (parseYaml(collectionsRaw) ?? {}) as Record<string, RawCollectionItem[]>
  const sortedYears = Object.keys(parsed).sort((a, b) => Number(b) - Number(a))

  let totalCount = 0
  const years: CollectionYearGroup[] = sortedYears.map((year) => {
    const rawItems = Array.isArray(parsed[year]) ? parsed[year] : []
    const items: CollectionEntry[] = [...rawItems]
      .reverse()
      .map((item, idx) => {
        const status: CollectionStatus = item.status ?? 'completed'
        const startDate = item.start_date ? String(item.start_date) : undefined
        const endDate = item.end_date ? String(item.end_date) : undefined
        const nameLines = item.name.split('_').filter(Boolean)
        const displayName = item.name.replace(/_/g, ' ')

        return {
          id: `${year}-${item.cover}-${idx}`,
          year,
          name: item.name,
          displayName,
          nameLines: nameLines.length > 0 ? nameLines : [displayName],
          cover: item.cover,
          status,
          startDate,
          endDate,
          dateLabel: formatCollectionDate(startDate, endDate, status, year),
          rating: typeof item.rating === 'number' ? item.rating : undefined,
          placeholderBg: blurhashToCssGradient(blurhashMap[item.cover]),
        }
      })

    totalCount += items.length
    return { year, items }
  })

  return { years, totalCount }
}
