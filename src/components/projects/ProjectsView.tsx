import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Cog,
  Cpu,
  FolderGit2,
  Languages,
  LayoutGrid,
  Mic,
  Radiation,
  Stethoscope,
  Wrench,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { SiteShell } from '@/components/layout/SiteShell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { ProjectCategory, ProjectItem } from '@/lib/projects'
import { cn } from '@/lib/utils'

const ICON_MAP = {
  'i-carbon-iot-platform': Cpu,
  'i-ion-ios-nuclear': Radiation,
  'i-carbon-reminder-medical': Stethoscope,
  'i-carbon-ibm-z-cloud-mod-stack': Cog,
  'i-carbon-translate': Languages,
  'i-carbon-microphone': Mic,
  'i-carbon-workspace': LayoutGrid,
  'i-carbon-campsite': Wrench,
  'i-simple-icons-leetcode': Code2,
  'i-carbon-ibm-cloud-sysdig-secure': BookOpen,
} as const

function ProjectIcon({ icon }: { icon?: string }) {
  if (icon && !icon.startsWith('i-')) {
    return (
      <span className="text-lg leading-none" aria-hidden="true">
        {icon}
      </span>
    )
  }

  const IconComponent = icon && icon in ICON_MAP
    ? ICON_MAP[icon as keyof typeof ICON_MAP]
    : FolderGit2

  return <IconComponent className="size-5" aria-hidden="true" />
}

function ProjectCard({ item }: { item: ProjectItem }) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-background">
          <ProjectIcon icon={item.icon} />
        </div>
        {item.isAvailable && item.hostLabel
          ? (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] opacity-70">
              {item.hostLabel}
              <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
            )
          : (
            <Badge variant="neutral" className="font-mono text-[10px]">
              ARCHIVE
            </Badge>
            )}
      </div>

      <div className="mt-4 space-y-1.5">
        <h3 className={cn('text-lg font-heading leading-snug', item.isAvailable && 'group-hover:underline')}>
          {item.name}
        </h3>
        <p className="text-sm leading-relaxed opacity-80">
          {item.desc}
        </p>
      </div>
    </>
  )

  if (!item.isAvailable) {
    return (
      <div className="flex h-full flex-col justify-between rounded-base border-2 border-border bg-secondary-background/75 p-5 opacity-85 shadow-shadow">
        {content}
      </div>
    )
  }

  return (
    <a
      href={item.link}
      target={item.isExternal ? '_blank' : undefined}
      rel={item.isExternal ? 'noopener noreferrer' : undefined}
      className="group flex h-full flex-col justify-between rounded-base border-2 border-border bg-secondary-background p-5 shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
    >
      {content}
    </a>
  )
}

export function ProjectsView({
  description,
  categories,
  totalCount,
}: {
  description: string
  categories: ProjectCategory[]
  totalCount: number
}) {
  const [activeCategory, setActiveCategory] = useState<string>('all')

  const visibleCategories = useMemo(
    () => (activeCategory === 'all' ? categories : categories.filter(cat => cat.name === activeCategory)),
    [categories, activeCategory],
  )

  return (
    <SiteShell currentPath="/projects">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge className="bg-main font-mono text-main-foreground">
              PROJECTS //
              {' '}
              {totalCount}
            </Badge>
          </div>
          <h1 className="text-4xl font-heading tracking-tight sm:text-5xl">
            Projects
          </h1>
          <p className="mt-1.5 text-sm opacity-75">
            {description}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t-2 border-border pt-4" role="group" aria-label="Category filter">
            <Button
              size="sm"
              variant={activeCategory === 'all' ? 'default' : 'neutral'}
              onClick={() => setActiveCategory('all')}
              aria-pressed={activeCategory === 'all'}
              className={cn(
                'font-mono',
                activeCategory !== 'all' && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
              )}
            >
              All
            </Button>
            {categories.map((category) => {
              const active = activeCategory === category.name
              return (
                <Button
                  key={category.name}
                  size="sm"
                  variant={active ? 'default' : 'neutral'}
                  onClick={() => setActiveCategory(category.name)}
                  aria-pressed={active}
                  className={cn(
                    'font-mono',
                    !active && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                  )}
                >
                  {category.name}
                </Button>
              )
            })}
          </div>
        </div>

        <div className="space-y-10">
          {visibleCategories.map(category => (
            <section key={category.name} className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="rounded-base border-2 border-border bg-main px-3 py-1 font-mono text-sm font-heading text-main-foreground shadow-[2px_2px_0px_0px_var(--border)]">
                  {category.name}
                </span>
                <span className="font-mono text-xs opacity-70">
                  {category.items.length}
                  {' '}
                  {category.items.length === 1 ? 'project' : 'projects'}
                </span>
                <span className="h-0.5 flex-1 bg-border/25" aria-hidden="true" />
              </div>

              <div
                className={cn(
                  'grid grid-cols-1 gap-4 md:grid-cols-2',
                  category.name !== 'Current Focus' && 'lg:grid-cols-3',
                )}
              >
                {category.items.map(item => (
                  <ProjectCard key={`${category.name}-${item.name}`} item={item} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </SiteShell>
  )
}
