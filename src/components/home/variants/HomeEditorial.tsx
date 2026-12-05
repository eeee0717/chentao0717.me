import { ArrowUpRight, Compass, Sparkles } from 'lucide-react'
import { AvatarAscii } from '@/components/home/AvatarAscii'
import type { HomeData } from '@/lib/home-types'
import { OSS_PROJECTS, SOCIAL_LINKS } from '@/lib/home-types'

interface HomeVariantProps {
  data: HomeData
}

export function HomeEditorial({ data }: HomeVariantProps) {
  return (
    <div className="flex min-h-0 flex-1 items-center bg-background">
      <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
        <div className="overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border bg-main px-4 py-2 font-mono text-xs font-heading text-main-foreground">
            <span>
              CHENTAO0717.CN // PERSONAL PROFILE //
              {' '}
              {data.currentCity.toUpperCase()}
            </span>
            <span className="flex flex-wrap items-center gap-2.5">
              <span>
                {data.totalPosts}
                {' '}
                POSTS
              </span>
              <span>·</span>
              <span>
                {data.totalCollections}
                {' '}
                COLLECTIONS
              </span>
              <span>·</span>
              <span>
                {data.totalPlaces}
                {' '}
                CITIES
              </span>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 p-6 lg:col-span-7 lg:p-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-base border-2 border-border bg-[#FACC00] px-2.5 py-1 font-mono text-xs font-heading text-black">
                  <Sparkles className="size-3.5" />
                  PORTFOLIO &amp; DIGITAL GARDEN
                </div>

                <h1 className="text-4xl font-heading leading-[0.98] tracking-tight sm:text-6xl">
                  HEY, I AM
                  <span className="mt-2.5 block w-fit border-2 border-border bg-main px-3.5 py-1 text-main-foreground shadow-shadow">
                    槑囿脑袋.
                  </span>
                </h1>

                <p className="max-w-xl font-serif text-base leading-relaxed text-foreground/90 sm:text-lg">
                  Currently studying for a graduate degree. Dreaming up ideas and making them come true — writing code, building AI tools, and capturing photos in
                  {' '}
                  {data.currentCity}
                  .
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5">
                  {OSS_PROJECTS.map(project => (
                    <a
                      key={project.name}
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-base border-2 border-border bg-background px-3 py-2 transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-main hover:text-main-foreground"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-heading">{project.name}</p>
                        <p className="truncate font-mono text-[11px] opacity-75">{project.role}</p>
                      </div>
                      <ArrowUpRight className="size-3.5 shrink-0" />
                    </a>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t-2 border-border pt-4">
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

            <div className="flex flex-col justify-between gap-4 border-t-2 border-border bg-background p-6 lg:col-span-5 lg:border-t-0 lg:border-l-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-heading uppercase opacity-70">
                  FIG. 01 — PORTRAIT
                </span>
                <span className="-rotate-2 rounded-base border-2 border-border bg-[#05E17A] px-2.5 py-0.5 font-mono text-[11px] font-heading text-black shadow-shadow">
                  CORE DEV @ CHERRY STUDIO
                </span>
              </div>

              <div className="rounded-base border-2 border-border bg-secondary-background p-3 shadow-shadow">
                <AvatarAscii className="mx-auto max-w-[250px] xl:max-w-[290px]" />
              </div>

              <div className="flex items-center justify-between font-mono text-xs">
                <span>GRADUATE STUDENT &amp; BUILDER</span>
                <span className="inline-flex items-center gap-1 font-heading">
                  <Compass className="size-3.5" />
                  {data.currentCity.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
