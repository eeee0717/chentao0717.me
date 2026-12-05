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

export interface HomeData {
  totalPosts: number
  latestPosts: HomePost[]
  totalCollections: number
  latestCollections: HomeCollectionItem[]
  totalPlaces: number
  currentCity: string
  featuredCities: string[]
}

export interface OssProject {
  name: string
  role: string
  url: string
  note: string
}

export const OSS_PROJECTS: OssProject[] = [
  {
    name: 'CherryStudio',
    role: 'Core Developer',
    url: 'https://github.com/CherryHQ/cherry-studio',
    note: 'Desktop AI client & Knowledge Base / Mobile',
  },
  {
    name: 'OpenCLI',
    role: 'Contributor',
    url: 'https://github.com/jackwener/OpenCLI',
    note: 'Universal CLI & browser adapter toolkit',
  },
  {
    name: 'scratch',
    role: 'Contributor',
    url: 'https://github.com/erictli/scratch',
    note: 'Minimal markdown note workspace',
  },
  {
    name: 'BewlyBewly',
    role: 'Contributor',
    url: 'https://github.com/BewlyBewly/BewlyBewly',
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
