import { ArrowUpRight, Compass, Sparkles } from 'lucide-react'
import type { HomeData } from '@/lib/home-types'
import { AvatarAscii } from '@/components/home/AvatarAscii'
import { Badge } from '@/components/ui/badge'
import { OSS_PROJECTS, SOCIAL_LINKS } from '@/lib/home-types'
import { formatDate } from '@/logics'

interface HomeVariantProps {
  data: HomeData
}

export function HomeEditorial({ data }: HomeVariantProps) {
  const [leadPost, ...otherPosts] = data.latestPosts

  return (
    <div className="bg-background pb-28">
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <div className="overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border bg-main px-4 py-2 font-mono text-xs font-heading text-main-foreground">
            <span>
              ISSUE 2026 // CHENTAO0717.CN
            </span>
            <span className="flex flex-wrap items-center gap-3">
              <span>
                {data.totalPosts}
                {' '}
                ESSAYS
              </span>
              <span>/</span>
              <span>
                {data.totalCollections}
                {' '}
                COLLECTIONS
              </span>
              <span>/</span>
              <span>{data.currentCity.toUpperCase()}</span>
            </span>
          </div>

          <section className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-8 p-6 sm:p-10 lg:col-span-7">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 rounded-base border-2 border-border bg-[#FACC00] px-3 py-1 font-mono text-xs font-heading text-black">
                  <Sparkles className="size-3.5" />
                  PORTFOLIO &amp; DIGITAL GARDEN
                </div>

                <h1 className="text-5xl font-heading leading-[0.98] tracking-tight sm:text-7xl">
                  HEY, I AM
                  <span className="mt-3 block w-fit border-2 border-border bg-main px-4 py-1.5 text-main-foreground shadow-shadow">
                    槑囿脑袋.
                  </span>
                </h1>

                <p className="max-w-xl font-serif text-lg leading-relaxed text-foreground/90 sm:text-xl">
                  Currently studying for a graduate degree. Core Developer of
                  {' '}
                  <a
                    href={OSS_PROJECTS[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border-b-2 border-border bg-[#FACC00]/50 px-1 font-sans font-heading text-foreground hover:bg-main hover:text-main-foreground"
                  >
                    CherryStudio
                  </a>
                  {' '}
                  and contributor to OpenCLI, scratch &amp; BewlyBewly. Writing code, capturing light in
                  {' '}
                  {data.currentCity}
                  .
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t-2 border-border pt-6">
                <a
                  href="#editorial-essays"
                  className="inline-flex items-center gap-2 rounded-base border-2 border-border bg-main px-4 py-2 text-sm font-heading text-main-foreground shadow-shadow transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
                >
                  Browse Essays
                  <ArrowUpRight className="size-4" />
                </a>
                {SOCIAL_LINKS.map(link => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-base border-2 border-border bg-background px-3 py-2 font-mono text-xs font-heading transition-all hover:bg-main hover:text-main-foreground"
                  >
                    {link.label}
                    <ArrowUpRight className="size-3.5" />
                  </a>
                ))}
              </div>
            </div>

            <div className="relative flex flex-col justify-between border-t-2 border-border bg-background p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-heading uppercase opacity-70">
                  FIG. 01 — PORTRAIT
                </span>
                <span className="-rotate-2 rounded-base border-2 border-border bg-[#05E17A] px-2.5 py-0.5 font-mono text-xs font-heading text-black shadow-shadow">
                  CORE DEV @ CHERRY STUDIO
                </span>
              </div>

              <div className="my-4 rounded-base border-2 border-border bg-secondary-background p-3 shadow-shadow">
                <AvatarAscii className="mx-auto max-w-[340px]" />
              </div>

              <div className="flex items-center justify-between font-mono text-xs">
                <span>GRADUATE STUDENT &amp; BUILDER</span>
                <span className="inline-flex items-center gap-1 font-heading">
                  <Compass className="size-3.5" />
                  {data.totalPlaces}
                  {' '}
                  CITIES
                </span>
              </div>
            </div>
          </section>

          <section id="editorial-essays" className="grid grid-cols-1 border-t-2 border-border lg:grid-cols-12">
            <div className="p-6 sm:p-8 lg:col-span-7">
              <div className="mb-6 flex items-baseline justify-between border-b-2 border-border pb-3">
                <h2 className="text-2xl font-heading tracking-tight">
                  LATEST ESSAYS
                </h2>
                <span className="font-mono text-xs opacity-70">
                  01 — 04 / ARCHIVE (
                  {data.totalPosts}
                  )
                </span>
              </div>

              {leadPost && (
                <a
                  href={`/posts/${leadPost.postId}`}
                  onClick={event => event.preventDefault()}
                  title="博文详情页将在 Phase 1 迁移"
                  className="mb-6 block rounded-base border-2 border-border bg-background p-5 shadow-shadow transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-xs">
                    <Badge className="bg-main text-main-foreground">LEAD STORY</Badge>
                    <span>
                      #
                      {leadPost.postId}
                    </span>
                    <span>·</span>
                    <span>{formatDate(leadPost.date, false)}</span>
                    {leadPost.duration && (
                      <>
                        <span>·</span>
                        <span>{leadPost.duration}</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-2xl font-heading leading-snug">
                    {leadPost.title}
                  </h3>
                  {leadPost.summary && (
                    <p className="mt-2 line-clamp-3 font-serif text-sm leading-relaxed opacity-85">
                      {leadPost.summary}
                    </p>
                  )}
                </a>
              )}

              <div className="divide-y-2 divide-border border-y-2 border-border">
                {otherPosts.map((post, index) => (
                  <a
                    key={post.postId}
                    href={`/posts/${post.postId}`}
                    onClick={event => event.preventDefault()}
                    title="博文详情页将在 Phase 1 迁移"
                    className="group flex items-center justify-between gap-4 py-4 transition-colors hover:bg-background px-2"
                  >
                    <div className="flex min-w-0 items-baseline gap-4">
                      <span className="font-mono text-lg font-heading text-main">
                        0
                        {index + 2}
                      </span>
                      <div className="min-w-0">
                        <h4 className="truncate text-base font-heading group-hover:underline">
                          {post.title}
                        </h4>
                        <p className="mt-0.5 font-mono text-xs opacity-70">
                          #
                          {post.postId}
                          {' · '}
                          {formatDate(post.date, false)}
                          {post.duration ? ` · ${post.duration}` : ''}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="size-4 shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            <aside className="flex flex-col divide-y-2 divide-border border-t-2 border-border lg:col-span-5 lg:border-t-0 lg:border-l-2">
              <div className="p-6">
                <h3 className="mb-4 font-mono text-xs font-heading tracking-wider uppercase opacity-75">
                  OPEN SOURCE INDEX
                </h3>
                <div className="space-y-2.5">
                  {OSS_PROJECTS.map(project => (
                    <a
                      key={project.name}
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-base border-2 border-border bg-background px-3.5 py-2.5 transition-all hover:bg-main hover:text-main-foreground"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-heading">{project.name}</span>
                          <span className="font-mono text-[11px] opacity-75">
                            [
                            {project.role}
                            ]
                          </span>
                        </div>
                        <p className="truncate text-xs opacity-80">{project.note}</p>
                      </div>
                      <ArrowUpRight className="size-4 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-mono text-xs font-heading tracking-wider uppercase opacity-75">
                    WATCH &amp; READ LOG
                  </h3>
                  <span className="font-mono text-xs">
                    {data.totalCollections}
                    {' '}
                    TOTAL
                  </span>
                </div>
                <div className="space-y-3">
                  {data.latestCollections.slice(0, 3).map(item => (
                    <div
                      key={`${item.year}-${item.name}`}
                      className="flex items-center gap-3 rounded-base border-2 border-border bg-background p-2"
                    >
                      <img
                        src={item.cover}
                        alt={item.name}
                        loading="lazy"
                        className="h-14 w-11 shrink-0 rounded-base border-2 border-border object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-heading">{item.name}</p>
                        <p className="font-mono text-xs opacity-70">
                          {item.year}
                          {item.status ? ` · ${item.status}` : ''}
                        </p>
                      </div>
                      {item.rating !== undefined && (
                        <span className="rounded-base border-2 border-border bg-[#FACC00] px-2 py-0.5 font-mono text-xs font-heading text-black">
                          {item.rating}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6">
                <h3 className="mb-3 font-mono text-xs font-heading tracking-wider uppercase opacity-75">
                  FOOTPRINTS (
                  {data.totalPlaces}
                  {' '}
                  CITIES)
                </h3>
                <p className="font-serif text-sm leading-relaxed opacity-85">
                  {data.featuredCities.join(' · ')}
                  {' · '}
                  {data.currentCity}
                </p>
              </div>
            </aside>
          </section>
        </div>
      </div>
    </div>
  )
}
