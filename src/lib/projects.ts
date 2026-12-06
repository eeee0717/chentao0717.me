import { parse as parseYaml } from 'yaml'
import projectsYamlRaw from '@/data/projects.yaml?raw'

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

interface ProjectsDataFile {
  description?: string
  projects?: Record<string, RawProjectItem[]>
}

function parseProjectsYaml(raw: string): ProjectsDataFile {
  const parsed = parseYaml(raw)
  return (parsed && typeof parsed === 'object') ? (parsed as ProjectsDataFile) : {}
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
  const data = parseProjectsYaml(projectsYamlRaw)
  const rawCategories = data.projects ?? {}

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
    description: data.description ?? '自己折腾与参与维护的开源及实战项目',
    categories,
    totalCount,
  }
}
