import dayjs from 'dayjs'

export interface PostSummary {
  id: string
  postId: string
  title: string
  dateStr: string
  year: string
  lang?: string
  duration?: string
  ai?: boolean
  aiAssisted?: boolean
  summary?: string
}

export interface PostHeading {
  depth: number
  slug: string
  text: string
}

export function formatPostDate(dateStr: string, includeYear = true): string {
  const date = dayjs(dateStr)
  if (!includeYear)
    return date.format('MM-DD')
  return date.format('YYYY-MM-DD')
}
