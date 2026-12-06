import { parse as parseYaml } from 'yaml'
import friendshipsRaw from '@/data/friendships.yaml?raw'

export interface FriendEntry {
  username: string
  avatar: string
  website: string
  hostname: string
  description?: string
  date: string
}

interface RawFriendEntry {
  username: string
  avatar: string
  website: string
  description?: string
  date: string
}

function resolveHostname(website: string): string {
  try {
    return new URL(website).hostname.replace(/^www\./, '')
  }
  catch {
    return website
  }
}

export function getFriendships(): FriendEntry[] {
  const parsed = parseYaml(friendshipsRaw)
  if (!Array.isArray(parsed))
    return []

  return (parsed as RawFriendEntry[])
    .map(item => ({
      username: item.username,
      avatar: item.avatar,
      website: item.website,
      hostname: resolveHostname(item.website),
      description: item.description,
      date: String(item.date ?? ''),
    }))
    .sort((a, b) => b.date.localeCompare(a.date))
}
