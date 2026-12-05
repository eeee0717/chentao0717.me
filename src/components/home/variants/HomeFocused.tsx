import { ArrowUpRight, BookOpen } from 'lucide-react'
import { AvatarAscii } from '@/components/home/AvatarAscii'
import { Button } from '@/components/ui/button'
import type { HomeData } from '@/lib/home-types'
import { OSS_PROJECTS, SOCIAL_LINKS } from '@/lib/home-types'

interface HomeVariantProps {
  data: HomeData
}

export function HomeFocused({ data }: HomeVariantProps) {
  return (
    <div className="bg-graph-grid flex min-h-0 flex-1 items-center">
      <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-5">
            <div className="relative mx-auto max-w-[290px] rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow xl:max-w-[330px]">
              <span className="absolute -top-3 left-4 rounded-base border-2 border-border bg-[#05E17A] px-2.5 py-0.5 font-mono text-xs font-heading text-black shadow-shadow">
                LIVE ASCII ·
                {' '}
                {data.currentCity.toUpperCase()}
              </span>
              <AvatarAscii />
            </div>
          </div>

          <div className="space-y-4 md:col-span-7">
            <h1 className="text-4xl font-heading leading-tight tracking-tight sm:text-5xl">
              Hey, I am
              <span className="mt-1 block text-main">槑囿脑袋.</span>
            </h1>

            <div className="space-y-2.5 text-base leading-relaxed text-foreground/90">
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
                  className="inline-flex items-center rounded-base border-2 border-border bg-secondary-background px-2 py-0.5 text-sm font-heading shadow-[2px_2px_0px_0px_var(--border)] transition-all hover:bg-main hover:text-main-foreground"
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
                      className="inline-flex items-center rounded-base border-2 border-border bg-secondary-background px-2 py-0.5 text-sm font-heading transition-colors hover:bg-main hover:text-main-foreground"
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

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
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
              {SOCIAL_LINKS.map(link => (
                <Button
                  key={link.label}
                  variant="neutral"
                  size="sm"
                  onClick={() => window.open(link.href, '_blank', 'noopener,noreferrer')}
                >
                  {link.label}
                  <ArrowUpRight />
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
