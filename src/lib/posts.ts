import type { CollectionEntry } from 'astro:content'
import { getCollection } from 'astro:content'
import type { PostSummary } from './post-types'

const POST_ID_PATTERN = /^\d+$/

export type PostEntry = CollectionEntry<'posts'>

export async function getPublishedPosts(): Promise<PostEntry[]> {
  const entries = await getCollection('posts', ({ data }) => !data.draft)
  const seenIds = new Map<string, string>()

  for (const entry of entries) {
    const postId = entry.data.postId
    if (!POST_ID_PATTERN.test(postId))
      throw new Error(`Invalid postId "${postId}" in ${entry.id}. Use digits only.`)

    const existing = seenIds.get(postId)
    if (existing && existing !== entry.id)
      throw new Error(`Duplicate postId "${postId}" in ${existing} and ${entry.id}`)

    seenIds.set(postId, entry.id)
  }

  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
}

export function toPostSummary(entry: PostEntry): PostSummary {
  const isoDate = entry.data.date.toISOString().slice(0, 10)
  return {
    id: entry.id,
    postId: entry.data.postId,
    title: entry.data.title,
    dateStr: isoDate,
    year: isoDate.slice(0, 4),
    lang: entry.data.lang,
    duration: entry.data.duration,
    type: entry.data.type,
    ai: entry.data.ai,
    summary: entry.data.summary,
    image: entry.data.image,
  }
}
