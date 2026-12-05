import { ArrowUpRight, BookOpen, Camera, FolderGit2, Layers, MapPin } from 'lucide-react'
import { TerminalProfileCard } from '@/components/home/TerminalProfileCard'
import { Button } from '@/components/ui/button'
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

  return (
    <div className="bg-dot-grid flex min-h-0 flex-1 items-center">
      <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <Card className="justify-between bg-secondary-background lg:col-span-7">
            <CardHeader className="gap-4">
              <CardTitle className="text-4xl leading-[1.08] tracking-tight sm:text-5xl">
                Hey, I am
                <span className="mt-2 block w-fit rounded-base border-2 border-border bg-main px-3 py-1 text-main-foreground shadow-shadow">
                  槑囿脑袋.
                </span>
              </CardTitle>

              <div className="space-y-3 text-[15px] leading-relaxed text-foreground/90">
                <p>
                  Currently studying for a graduate degree.
                </p>
                <p>
                  Core Developer of
                  {' '}
                  <ProjectPill project={cherryStudio} />
                  .
                  <br />
                  Contributor of
                  {' '}
                  {contribProjects.map(project => (
                    <ProjectPill key={project.name} project={project} />
                  ))}
                  .
                </p>
                <p>
                  Dreaming up ideas and making them come true is where my passion lies. Outside of programming, I enjoy photography and travelling — currently in
                  {' '}
                  {data.currentCity}
                  .
                </p>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2.5">
                <Button
                  size="sm"
                  onClick={event => event.preventDefault()}
                  title="Blogs 将在 Phase 1 迁移"
                >
                  <BookOpen />
                  Blogs
                </Button>
                <Button
                  size="sm"
                  variant="neutral"
                  onClick={event => event.preventDefault()}
                  title="Projects 将在 Phase 2 迁移"
                >
                  <FolderGit2 />
                  Projects
                </Button>
                <Button
                  size="sm"
                  variant="neutral"
                  onClick={event => event.preventDefault()}
                  title="Collections 将在 Phase 2 迁移"
                >
                  <Layers />
                  Collections
                </Button>
                <Button
                  size="sm"
                  variant="neutral"
                  onClick={event => event.preventDefault()}
                  title="Photos 将在 Phase 3 迁移"
                >
                  <Camera />
                  Photos
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t-2 border-border pt-3.5">
                <span className="mr-1 font-mono text-xs font-heading uppercase opacity-70">
                  Find me:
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
                  onClick={event => event.preventDefault()}
                  title="Collections 页面将在 Phase 2 迁移"
                  className={cn(
                    'group flex items-center gap-3 rounded-base border-2 border-border bg-secondary-background p-3 shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none',
                    data.recentPlaces.length ? 'sm:col-span-7' : 'sm:col-span-12',
                  )}
                >
                  <img
                    src={current.cover}
                    alt={current.name}
                    width={44}
                    height={60}
                    className="h-[60px] w-[44px] shrink-0 rounded-base border-2 border-border object-cover"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="inline-block rounded-base border-2 border-border bg-[#FACC00] px-1.5 py-0.5 font-mono text-[10px] font-heading text-black">
                      IN PROGRESS
                    </span>
                    <p className="truncate text-sm font-heading group-hover:underline" title={current.name}>
                      {current.name}
                    </p>
                    {current.startDate && (
                      <p className="truncate font-mono text-[11px] opacity-70">
                        since
                        {' '}
                        {current.startDate}
                      </p>
                    )}
                  </div>
                </a>
              )}

              {data.recentPlaces.length > 0 && (
                <div
                  className={cn(
                    'flex flex-col justify-between rounded-base border-2 border-border bg-secondary-background p-3 shadow-shadow',
                    current ? 'sm:col-span-5' : 'sm:col-span-12',
                  )}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="rounded-base border-2 border-border bg-[#05E17A] px-1.5 py-0.5 font-mono text-[10px] font-heading text-black">
                      LAST TRIP
                    </span>
                    <MapPin className="size-3.5 shrink-0 opacity-75" />
                  </div>
                  <div className="mt-1.5 min-w-0">
                    <p className="truncate text-base font-heading">
                      {data.recentPlaces[0]}
                    </p>
                    {data.recentPlaces.length > 1 && (
                      <p className="truncate font-mono text-[11px] opacity-70">
                        {data.recentPlaces.slice(1, 3).join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
