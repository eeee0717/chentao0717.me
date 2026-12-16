import { parse as parseYaml } from 'yaml'
import type {
  HomeCollectionItem,
  HomeData,
  HomeFootprintGroup,
  HomePost,
} from './home-types'
import collectionsRaw from '@/data/collections.yaml?raw'
import footprintsRaw from '@/data/footprints.yaml?raw'

interface RawCollectionItem {
  name: string
  cover: string
  status?: 'completed' | 'in_progress' | 'wishlist'
  start_date?: string
  end_date?: string
  rating?: number
}

interface RawFootprintCategory {
  label: string
  places?: Array<{
    label: string
    coords?: string
    from?: string
    current?: boolean
  }>
}

const rawPosts = import.meta.glob('/content/posts/*.{md,mdx}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function parseFrontmatter(markdown: string): Record<string, unknown> {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match)
    return {}
  const parsed = parseYaml(match[1])
  return (parsed && typeof parsed === 'object') ? (parsed as Record<string, unknown>) : {}
}

function loadLatestPosts(): { totalPosts: number, latestPosts: HomePost[] } {
  const published: HomePost[] = []

  for (const [filePath, raw] of Object.entries(rawPosts)) {
    const fileName = filePath.split('/').pop() ?? filePath
    if (fileName === 'index.md' || fileName === 'index.mdx')
      continue

    const data = parseFrontmatter(raw)
    if (data.draft || !data.date)
      continue

    published.push({
      postId: String(data.postId ?? fileName.replace(/\.mdx?$/, '')),
      title: String(data.title ?? fileName),
      date: new Date(String(data.date)).toISOString(),
      duration: data.duration ? String(data.duration) : undefined,
      lang: data.lang ? String(data.lang) : undefined,
      summary: data.summary ? String(data.summary) : undefined,
    })
  }

  published.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return {
    totalPosts: published.length,
    latestPosts: published.slice(0, 6),
  }
}

function loadLatestCollections(): {
  totalCollections: number
  latestCollections: HomeCollectionItem[]
  currentCollection?: HomeCollectionItem
} {
  const parsed = (parseYaml(collectionsRaw) ?? {}) as Record<string, RawCollectionItem[]>
  const years = Object.keys(parsed).sort((a, b) => Number(b) - Number(a))
  const flattened: HomeCollectionItem[] = []

  for (const year of years) {
    const items = [...(parsed[year] ?? [])].reverse()
    for (const item of items) {
      flattened.push({
        year,
        name: item.name.replaceAll('_', ' '),
        cover: item.cover,
        status: item.status,
        rating: item.rating,
        startDate: item.start_date,
        endDate: item.end_date,
      })
    }
  }

  const currentCollection = flattened.find(item => item.status === 'in_progress') ?? flattened[0]

  return {
    totalCollections: flattened.length,
    latestCollections: flattened.slice(0, 4),
    currentCollection,
  }
}

function loadFootprints(): {
  totalPlaces: number
  currentCity: string
  featuredCities: string[]
  recentPlaces: string[]
  footprintGroups: HomeFootprintGroup[]
} {
  const categories = (parseYaml(footprintsRaw) ?? []) as RawFootprintCategory[]
  const visited = categories.find(c => c.label === 'Visited')?.places ?? []
  const residence = categories.find(c => c.label === 'Residence')?.places ?? []

  const footprintGroups: HomeFootprintGroup[] = categories.map((category) => {
    const places = (category.places ?? []).map(place => ({
      label: place.label,
      coords: place.coords ? String(place.coords) : undefined,
      from: place.from,
      current: Boolean(place.current),
    }))
    return {
      label: category.label,
      places: category.label === 'Visited' ? [...places].reverse() : places,
    }
  })

  return {
    totalPlaces: visited.length + residence.length,
    currentCity: '杭州',
    featuredCities: visited.slice(0, 12).map(place => place.label),
    recentPlaces: [...visited].reverse().map(place => place.label),
    footprintGroups,
  }
}

export function getHomeData(): HomeData {
  const { totalPosts, latestPosts } = loadLatestPosts()
  const { totalCollections, latestCollections, currentCollection } = loadLatestCollections()
  const {
    totalPlaces,
    currentCity,
    featuredCities,
    recentPlaces,
    footprintGroups,
  } = loadFootprints()

  return {
    totalPosts,
    latestPosts,
    totalCollections,
    latestCollections,
    currentCollection,
    totalPlaces,
    currentCity,
    featuredCities,
    recentPlaces,
    footprintGroups,
  }
}
