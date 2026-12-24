import type { CollectionEntry } from 'astro:content'
import { getCollection } from 'astro:content'
import type { PostSummary } from './post-types'

const RESERVED_PRIVATE_SLUGS = new Set(['index'])
const PRIVATE_SLUG_PATTERN = /^[a-z0-9][a-z0-9-_]*$/i

export type PrivatePostEntry = CollectionEntry<'privatePosts'>

export function resolvePrivateSlug(entry: PrivatePostEntry): string {
  const customSlug = entry.data.slug?.trim()
  const derivedSlug = entry.id
    .replace(/^private\//, '')
    .replace(/\.mdx?$/i, '')
    .replaceAll('/', '-')

  const slug = customSlug || derivedSlug

  if (!PRIVATE_SLUG_PATTERN.test(slug))
    throw new Error(`Invalid private slug "${slug}" in ${entry.id}. Use letters, digits, hyphens, or underscores.`)

  if (RESERVED_PRIVATE_SLUGS.has(slug.toLowerCase()))
    throw new Error(`Reserved private slug "${slug}" in ${entry.id}. Choose a different slug.`)

  return slug
}

export async function getRoutablePrivatePosts(): Promise<Array<{ entry: PrivatePostEntry, slug: string }>> {
  const entries = await getCollection('privatePosts', ({ data }) => import.meta.env.DEV || !data.draft)
  const seenSlugs = new Map<string, string>()

  const resolved = entries.map((entry) => {
    const slug = resolvePrivateSlug(entry)
    const lowerSlug = slug.toLowerCase()
    const existing = seenSlugs.get(lowerSlug)
    if (existing && existing !== entry.id)
      throw new Error(`Duplicate private slug "${slug}" in ${existing} and ${entry.id}`)

    seenSlugs.set(lowerSlug, entry.id)
    return { entry, slug }
  })

  return resolved.sort((a, b) => {
    const timeA = a.entry.data.date?.getTime() ?? 0
    const timeB = b.entry.data.date?.getTime() ?? 0
    return timeB - timeA
  })
}

export function toPrivatePostSummary(entry: PrivatePostEntry, slug: string): PostSummary {
  const isoDate = (entry.data.date ?? new Date()).toISOString().slice(0, 10)
  return {
    id: entry.id,
    postId: slug,
    title: entry.data.title,
    dateStr: isoDate,
    year: isoDate.slice(0, 4),
    lang: entry.data.lang,
    duration: entry.data.duration,
    ai: entry.data.ai,
    authorship: entry.data.authorship,
    summary: entry.data.summary,
  }
}
