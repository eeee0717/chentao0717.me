import { ArrowUpRight, BookOpen, Camera, FolderGit2, Layers } from 'lucide-react'
import { TerminalProfileCard } from '@/components/home/TerminalProfileCard'
import { TravelFlipCard } from '@/components/home/TravelFlipCard'
import { buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { HomeData, OssProject } from '@/lib/home-types'
import { OSS_PROJECTS, SOCIAL_LINKS } from '@/lib/home-types'
import { cn } from '@/lib/utils'

interface HomeVariantProps {
  data: HomeData
}

function ProjectPill({ project }: { project: OssProject }) {
  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className="mx-0.5 inline-flex items-center gap-1.5 rounded-base border-2 border-border bg-background px-2 py-0.5 align-baseline font-mono text-xs font-heading text-foreground transition-colors hover:bg-main hover:text-main-foreground"
    >
      <img
        src={project.icon}
        alt=""
        width={14}
        height={14}
        loading="eager"
        className="size-3.5 rounded-[2px] object-cover"
      />
      <span>{project.name}</span>
    </a>
  )
}

export function HomeBento({ data }: HomeVariantProps) {
  const [cherryStudio, ...contribProjects] = OSS_PROJECTS
  const current = data.currentCollection
  const visitedPlaces = data.footprintGroups.find(group => group.label === 'Visited')?.places ?? []

  return (
    <div className="bg-dot-grid flex min-h-0 flex-1 items-center">
      <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <Card className="justify-between bg-secondary-background lg:col-span-7">
            <CardHeader className="gap-4">
              <CardTitle className="text-4xl leading-[1.08] tracking-tight sm:text-5xl">
                你好，我是
                <span className="mt-2 block w-fit rounded-base border-2 border-border bg-main px-3 py-1 text-main-foreground shadow-shadow">
                  槑囿脑袋。
                </span>
              </CardTitle>

              <div className="space-y-3 text-[15px] leading-relaxed text-foreground/90">
                <p>
                  目前就读硕士研究生。
                </p>
                <p>
                  <ProjectPill project={cherryStudio} />
                  {' '}
                  核心开发者，同时参与
                  {' '}
                  {contribProjects.map(project => (
                    <ProjectPill key={project.name} project={project} />
                  ))}
                  {' '}
                  等开源项目。
                </p>
                <p>
                  热爱折腾想法并把它们变成现实。写代码之外，喜欢摄影与旅行 —— 当前坐标
                  {' '}
                  {data.currentCity}
                  。
                </p>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2.5">
                <a
                  href="/posts"
                  className={buttonVariants({ size: 'sm' })}
                >
                  <BookOpen />
                  博客
                </a>
                <a
                  href="/projects"
                  className={buttonVariants({ size: 'sm', variant: 'neutral' })}
                >
                  <FolderGit2 />
                  项目
                </a>
                <a
                  href="/collections"
                  className={buttonVariants({ size: 'sm', variant: 'neutral' })}
                >
                  <Layers />
                  收藏
                </a>
                <a
                  href="/photos"
                  className={buttonVariants({ size: 'sm', variant: 'neutral' })}
                >
                  <Camera />
                  摄影
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t-2 border-border pt-3.5">
                <span className="mr-1 font-mono text-xs font-heading opacity-70">
                  找到我：
                </span>
                {SOCIAL_LINKS.map(item => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-base border-2 border-border bg-background px-2.5 py-1 font-mono text-xs font-heading transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-main hover:text-main-foreground"
                  >
                    {item.label}
                    <ArrowUpRight className="size-3" />
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-4 lg:col-span-5">
            <TerminalProfileCard data={data} />

            <div className="grid grid-cols-1 items-stretch gap-3.5 sm:grid-cols-12">
              {current && (
                <a
                  href="/collections"
                  className={cn(
                    'group flex items-center gap-2.5 rounded-base border-2 border-border bg-secondary-background p-3 shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none',
                    visitedPlaces.length ? 'sm:col-span-6' : 'sm:col-span-12',
                  )}
                >
                  <img
                    src={current.cover}
                    alt={current.name}
                    width={40}
                    height={56}
                    className="h-[56px] w-[40px] shrink-0 rounded-base border-2 border-border object-cover"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="inline-block rounded-base border-2 border-border bg-[#FACC00] px-1.5 py-0.5 font-mono text-[10px] font-heading text-black">
                      进行中
                    </span>
                    <p className="truncate text-sm font-heading group-hover:underline" title={current.name}>
                      {current.name}
                    </p>
                    {current.startDate && (
                      <p className="truncate font-mono text-[11px] opacity-70">
                        始于
                        {' '}
                        {current.startDate}
                      </p>
                    )}
                  </div>
                </a>
              )}

              {visitedPlaces.length > 0 && (
                <TravelFlipCard
                  place={visitedPlaces[0]}
                  tripNumber={visitedPlaces.length}
                  className={current ? 'sm:col-span-6' : 'sm:col-span-12'}
                />
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
