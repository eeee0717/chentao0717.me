import { ArrowUpRight, BookOpen, FolderGit2, Layers } from 'lucide-react'
import { BrutalistStar } from '@/components/home/BrutalistShapes'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { HomeData } from '@/lib/home-types'
import { OSS_PROJECTS, SOCIAL_LINKS } from '@/lib/home-types'

interface HomeVariantProps {
  data: HomeData
}

export function HomeFocused({ data }: HomeVariantProps) {
  return (
    <div className="bg-graph-grid flex min-h-0 flex-1 items-center">
      <section className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
        <div className="rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow sm:p-10">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-[#05E17A] font-mono text-black">
                ●
                {' '}
                {data.currentCity.toUpperCase()}
                , CN
              </Badge>
              <Badge variant="neutral">GRADUATE STUDENT</Badge>
              <Badge variant="neutral">CHERRY STUDIO CORE</Badge>
            </div>
            <BrutalistStar className="size-10 rotate-6 sm:size-12" />
          </div>

          <div className="mt-6 space-y-5">
            <h1 className="text-4xl font-heading leading-[1.06] tracking-tight sm:text-6xl">
              Hey, I am
              <span className="mt-2 inline-block rounded-base border-2 border-border bg-main px-3.5 py-1 text-main-foreground shadow-shadow sm:mt-0 sm:ml-3">
                槑囿脑袋.
              </span>
            </h1>

            <div className="max-w-2xl space-y-3 text-base leading-relaxed text-foreground/90 sm:text-lg">
              <p>
                Currently studying for a graduate degree.
              </p>
              <p>
                Core Developer of
                {' '}
                <a
                  href={OSS_PROJECTS[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-base border-2 border-border bg-background px-2 py-0.5 text-sm font-heading shadow-[2px_2px_0px_0px_var(--border)] transition-all hover:bg-main hover:text-main-foreground"
                >
                  CherryStudio
                </a>
                . Contributor of
                {' '}
                {OSS_PROJECTS.slice(1).map((proj, index) => (
                  <span key={proj.name}>
                    {index > 0 ? ' ' : ''}
                    <a
                      href={proj.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-base border-2 border-border bg-background px-2 py-0.5 text-sm font-heading transition-colors hover:bg-main hover:text-main-foreground"
                    >
                      {proj.name}
                    </a>
                  </span>
                ))}
              </p>
              <p>
                Dreaming up ideas and making them come true is where my passion lies. Outside of programming, I enjoy photography and
                {' '}
                <span className="inline-flex items-center rounded-base border-2 border-border bg-[#FACC00] px-2 py-0.5 font-mono text-xs font-heading text-black">
                  Travel Footprints (
                  {data.totalPlaces}
                  )
                </span>
                {' '}
                — currently in
                {' '}
                {data.currentCity}
                .
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-4 border-t-2 border-border pt-5 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                onClick={event => event.preventDefault()}
                title="Blog 将在 Phase 1 迁移"
              >
                <BookOpen />
                Blog (
                {data.totalPosts}
                )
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
                Collections (
                {data.totalCollections}
                )
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {SOCIAL_LINKS.map(link => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-base border-2 border-border bg-background px-2.5 py-1.5 font-mono text-xs font-heading transition-colors hover:bg-main hover:text-main-foreground"
                >
                  {link.label}
                  <ArrowUpRight className="size-3" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
