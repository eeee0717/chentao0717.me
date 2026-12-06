import projectsMdRaw from '/pages/projects.md?raw'
import { parse as parseYaml } from 'yaml'

export interface ProjectItem {
  name: string
  link: string
  desc: string
  icon?: string
  isExternal: boolean
  hostLabel?: string
  isAvailable: boolean
}

export interface ProjectCategory {
  name: string
  items: ProjectItem[]
}

interface RawProjectItem {
  name: string
  link: string
  desc: string
  icon?: string
}

interface ProjectsFrontmatter {
  description?: string
  projects?: Record<string, RawProjectItem[]>
}

function parseFrontmatter(markdown: string): ProjectsFrontmatter {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match)
    return {}

  const parsed = parseYaml(match[1])
  return (parsed && typeof parsed === 'object') ? (parsed as ProjectsFrontmatter) : {}
}

function resolveHostLabel(link: string): string | undefined {
  try {
    return new URL(link).hostname.replace(/^www\./, '')
  }
  catch {
    return undefined
  }
}

export function getProjectsData(): {
  description: string
  categories: ProjectCategory[]
  totalCount: number
} {
  const frontmatter = parseFrontmatter(projectsMdRaw)
  const rawCategories = frontmatter.projects ?? {}

  let totalCount = 0
  const categories: ProjectCategory[] = Object.entries(rawCategories).map(([name, rawItems]) => {
    const items: ProjectItem[] = (Array.isArray(rawItems) ? rawItems : []).map((item) => {
      const isExternal = /^https?:\/\//.test(item.link)
      const isAvailable = isExternal
      const hostLabel = isExternal ? resolveHostLabel(item.link) : undefined

      return {
        name: item.name,
        link: item.link,
        desc: item.desc,
        icon: item.icon,
        isExternal,
        hostLabel,
        isAvailable,
      }
    })

    totalCount += items.length
    return { name, items }
  })

  return {
    description: frontmatter.description ?? 'List of projects that I am proud of.',
    categories,
    totalCount,
  }
}
