import { ArrowUpRight, BookOpen, Compass, Film } from 'lucide-react'
import type { HomeData } from '@/lib/home-types'
import { AvatarAscii } from '@/components/home/AvatarAscii'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import ImageCard from '@/components/ui/image-card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { OSS_PROJECTS, SOCIAL_LINKS } from '@/lib/home-types'
import { formatDate } from '@/logics'

interface HomeVariantProps {
  data: HomeData
}

export function HomeFocused({ data }: HomeVariantProps) {
  return (
    <div className="bg-graph-grid pb-28">
      <section className="mx-auto max-w-5xl px-4 pt-12 pb-12 sm:px-6 sm:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-5">
            <div className="relative mx-auto max-w-[340px] rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow">
              <span className="absolute -top-3 left-4 rounded-base border-2 border-border bg-[#05E17A] px-2.5 py-0.5 font-mono text-xs font-heading text-black shadow-shadow">
                LIVE ASCII
              </span>
              <AvatarAscii />
            </div>
          </div>

          <div className="space-y-5 md:col-span-7">
            <h1 className="text-4xl font-heading leading-tight tracking-tight sm:text-5xl">
              Hey, I am
              <span className="mt-1 block text-main">槑囿脑袋.</span>
            </h1>

            <div className="space-y-3 text-base leading-relaxed text-foreground/90">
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
                Dreaming up ideas and making them come true is where my passion lies. Outside of programming, I enjoy photography and travelling — currently in
                {' '}
                <span className="rounded-base border-2 border-border bg-[#FACC00] px-1.5 py-0.5 font-mono text-sm font-heading text-black">
                  {data.currentCity}
                </span>
                .
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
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

      <section className="mx-auto max-w-5xl px-4 sm:px-6">
        <Card className="bg-secondary-background">
          <CardContent className="pt-2">
            <Tabs defaultValue="posts">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
                <TabsList className="w-full sm:w-auto">
                  <TabsTrigger value="posts">
                    <BookOpen />
                    Latest Posts (
                    {data.totalPosts}
                    )
                  </TabsTrigger>
                  <TabsTrigger value="collections">
                    <Film />
                    Collections (
                    {data.totalCollections}
                    )
                  </TabsTrigger>
                  <TabsTrigger value="footprints">
                    <Compass />
                    Footprints (
                    {data.totalPlaces}
                    )
                  </TabsTrigger>
                </TabsList>
                <span className="hidden font-mono text-xs opacity-65 sm:inline">
                  QUICK PEEK DECK
                </span>
              </div>

              <TabsContent value="posts" className="mt-0 space-y-2.5">
                {data.latestPosts.map(post => (
                  <a
                    key={post.postId}
                    href={`/posts/${post.postId}`}
                    onClick={event => event.preventDefault()}
                    title="博文详情页将在 Phase 1 迁移"
                    className="flex flex-col justify-between gap-2 rounded-base border-2 border-border bg-background px-4 py-3 transition-all hover:translate-x-1 hover:bg-main hover:text-main-foreground sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="font-mono text-xs font-heading opacity-75">
                        #
                        {post.postId}
                      </span>
                      <span className="truncate font-heading">{post.title}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 font-mono text-xs opacity-80">
                      <span>{formatDate(post.date, false)}</span>
                      {post.duration && (
                        <span>
                          ·
                          {' '}
                          {post.duration}
                        </span>
                      )}
                      <ArrowUpRight className="size-3.5" />
                    </div>
                  </a>
                ))}
              </TabsContent>

              <TabsContent value="collections" className="mt-0">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {data.latestCollections.map(item => (
                    <ImageCard
                      key={`${item.year}-${item.name}`}
                      imageUrl={item.cover}
                      caption={`${item.name}${item.rating !== undefined ? ` · ★ ${item.rating}` : ''}`}
                      className="w-full"
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="footprints" className="mt-0 space-y-4">
                <p className="text-sm opacity-85">
                  已走过
                  {' '}
                  <strong>{data.totalPlaces}</strong>
                  {' '}
                  座城市与常驻地，目前主要活动于
                  {' '}
                  <strong>{data.currentCity}</strong>
                  （完整 Mapbox 交互地图将在 Phase 3 迁入）。
                </p>
                <div className="flex flex-wrap gap-2">
                  {data.featuredCities.map(city => (
                    <Badge key={city} className="bg-main font-mono text-main-foreground">
                      {city}
                    </Badge>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
