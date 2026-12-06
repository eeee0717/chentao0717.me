export interface HomePost {
  postId: string
  title: string
  date: string
  duration?: string
  lang?: string
  summary?: string
}

export interface HomeCollectionItem {
  year: string
  name: string
  cover: string
  status?: 'completed' | 'in_progress' | 'wishlist'
  rating?: number
  startDate?: string
  endDate?: string
}

export interface HomeFootprintPlace {
  label: string
  coords?: string
  from?: string
  current?: boolean
}

export interface HomeFootprintGroup {
  label: string
  places: HomeFootprintPlace[]
}

export interface HomeData {
  totalPosts: number
  latestPosts: HomePost[]
  totalCollections: number
  latestCollections: HomeCollectionItem[]
  currentCollection?: HomeCollectionItem
  totalPlaces: number
  currentCity: string
  featuredCities: string[]
  recentPlaces: string[]
  footprintGroups: HomeFootprintGroup[]
}

export interface OssProject {
  name: string
  role: string
  url: string
  icon: string
  note: string
}

export const OSS_PROJECTS: OssProject[] = [
  {
    name: 'Cherry Studio',
    role: 'Core Developer',
    url: 'https://github.com/CherryHQ/cherry-studio',
    icon: 'https://github.com/CherryHQ.png?size=64',
    note: 'Desktop AI client & Knowledge Base / Mobile',
  },
  {
    name: 'scratch',
    role: 'Contributor',
    url: 'https://github.com/erictli/scratch',
    icon: 'https://github.com/erictli.png?size=64',
    note: 'Minimal markdown note workspace',
  },
  {
    name: 'OpenCLI',
    role: 'Contributor',
    url: 'https://github.com/jackwener/OpenCLI',
    icon: 'https://github.com/jackwener.png?size=64',
    note: 'Universal CLI & browser adapter toolkit',
  },
  {
    name: 'BewlyBewly',
    role: 'Contributor',
    url: 'https://github.com/BewlyBewly/BewlyBewly',
    icon: 'https://github.com/BewlyBewly.png?size=64',
    note: 'Redesigned Bilibili browser extension',
  },
]

export const SOCIAL_LINKS = [
  {
    label: 'GitHub',
    href: 'https://github.com/eeee0717',
    handle: '@eeee0717',
  },
  {
    label: 'Twitter / X',
    href: 'https://x.com/chentao_007',
    handle: '@chentao_007',
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/eeee0717_/',
    handle: '@eeee0717_',
  },
  {
    label: '哔哩哔哩',
    href: 'https://space.bilibili.com/52423255',
    handle: 'Bilibili',
  },
] as const
