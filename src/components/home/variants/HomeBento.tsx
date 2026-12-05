import { ArrowUpRight, BookOpen, Camera, Compass, Film, Terminal } from 'lucide-react'
import type { HomeData } from '@/lib/home-types'
import { AvatarAscii } from '@/components/home/AvatarAscii'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import Marquee from '@/components/ui/marquee'
import { OSS_PROJECTS, SOCIAL_LINKS } from '@/lib/home-types'
import { formatDate } from '@/logics'

interface HomeVariantProps {
  data: HomeData
}

const MARQUEE_ITEMS = [
  'CHERRY STUDIO CORE',
  '★',
  'OPENCLI',
  '★',
  'SCRATCH',
  '★',
  'BEWLYBEWLY',
  '★',
  'PHOTOGRAPHY',
  '★',
  'RUST & TYPESCRIPT',
  '★',
]

export function HomeBento({ data }: HomeVariantProps) {
  return (
    <div className="bg-dot-grid pb-28">
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="bg-secondary-background lg:col-span-7 justify-between">
            <CardHeader className="gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-main text-main-foreground">GRADUATE STUDENT</Badge>
                <Badge variant="neutral">CHERRY STUDIO CORE</Badge>
                <Badge variant="neutral">
                  <Compass className="size-3" />
                  {data.currentCity.toUpperCase()}
                </Badge>
              </div>
              <CardTitle className="text-4xl leading-[1.08] tracking-tight sm:text-5xl">
                Hey, I am
                <span className="mt-2 inline-block rounded-base border-2 border-border bg-main px-3 py-1 text-main-foreground shadow-shadow">
                  槑囿脑袋.
                </span>
              </CardTitle>
              <CardDescription className="max-w-xl text-base leading-relaxed text-foreground/90">
                Dreaming up ideas and making them come true. Core Developer of
                {' '}
                <a
                  href={OSS_PROJECTS[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-heading underline decoration-2 underline-offset-4 hover:bg-main hover:text-main-foreground"
                >
                  CherryStudio
                </a>
                , contributor to OpenCLI, scratch &amp; BewlyBewly. Outside of code, I shoot street &amp; travel photos and collect films &amp; books.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => document.getElementById('bento-posts')?.scrollIntoView({ behavior: 'smooth' })}>
                  <BookOpen />
                  Read Latest Posts (
                  {data.totalPosts}
                  )
                </Button>
                <Button
                  variant="neutral"
                  onClick={() => window.open('https://space.bilibili.com/52423255', '_blank', 'noopener,noreferrer')}
                >
                  <Film />
                  Bilibili Coding
                  <ArrowUpRight />
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t-2 border-border pt-4">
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

          <div className="flex flex-col overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow lg:col-span-5">
            <div className="flex items-center justify-between border-b-2 border-border bg-main px-4 py-2.5 text-main-foreground">
              <div className="flex items-center gap-1.5">
                <span className="size-3 rounded-full border-2 border-border bg-secondary-background" />
                <span className="size-3 rounded-full border-2 border-border bg-[#FACC00]" />
                <span className="size-3 rounded-full border-2 border-border bg-[#05E17A]" />
              </div>
              <span className="font-mono text-xs font-heading tracking-wide">
                avatar.ascii // LIVE
              </span>
              <Terminal className="size-4" />
            </div>
            <div className="flex flex-1 items-center justify-center bg-background/60 p-4">
              <AvatarAscii masked={false} className="max-w-[320px]" />
            </div>
            <div className="flex items-center justify-between border-t-2 border-border bg-secondary-background px-4 py-2 font-mono text-xs">
              <span className="inline-flex items-center gap-1.5 font-heading">
                <span className="size-2 rounded-full bg-[#05E17A] ring-2 ring-border" />
                TYPING ·
                {' '}
                {data.currentCity.toUpperCase()}
              </span>
              <span className="inline-flex items-center gap-1 opacity-75">
                <Camera className="size-3.5" />
                512×512 CANVAS
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="my-2">
        <Marquee items={MARQUEE_ITEMS} />
      </div>

      <section id="bento-posts" className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="bg-secondary-background lg:col-span-7">
            <CardHeader className="border-b-2 border-border pb-4">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-2xl">Latest Writing</CardTitle>
                <Badge className="font-mono">
                  {data.totalPosts}
                  {' '}
                  POSTS
                </Badge>
              </div>
              <CardDescription>
                技术折腾、开源复盘与随笔记录（真实读取自 pages/posts）
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-2">
              {data.latestPosts.map(post => (
                <a
                  key={post.postId}
                  href={`/posts/${post.postId}`}
                  onClick={event => event.preventDefault()}
                  title="博文详情页将在 Phase 1 迁移"
                  className="group flex flex-col justify-between gap-2 rounded-base border-2 border-border bg-background p-4 shadow-shadow transition-all hover:translate-x-1 hover:translate-y-1 hover:bg-main hover:text-main-foreground hover:shadow-none sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-base border-2 border-border bg-secondary-background px-1.5 py-0.5 font-mono text-xs font-heading text-foreground">
                        #
                        {post.postId}
                      </span>
                      {post.lang === 'zh' && (
                        <span className="rounded-base border-2 border-border bg-[#FACC00] px-1.5 py-0.5 font-mono text-[11px] font-heading text-black">
                          中文
                        </span>
                      )}
                      {post.summary && (
                        <span className="rounded-base border-2 border-border bg-[#05E17A] px-1.5 py-0.5 font-mono text-[11px] font-heading text-black">
                          AI SUMMARY
                        </span>
                      )}
                    </div>
                    <h3 className="truncate text-base font-heading">
                      {post.title}
                    </h3>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-xs opacity-85">
                    <span>{formatDate(post.date, false)}</span>
                    {post.duration && (
                      <span>
                        ·
                        {' '}
                        {post.duration}
                      </span>
                    )}
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </a>
              ))}
            </CardContent>
          </Card>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <Card className="bg-secondary-background">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-xl">Travel Footprints</CardTitle>
                  <Badge className="bg-[#FACC00] font-mono text-black">
                    {data.totalPlaces}
                    {' '}
                    CITIES
                  </Badge>
                </div>
                <CardDescription>
                  Currently in
                  {' '}
                  {data.currentCity}
                  {' '}
                  · 摄影与旅行足迹
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {data.featuredCities.map(city => (
                  <Badge key={city} variant="neutral" className="font-mono">
                    {city}
                  </Badge>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-secondary-background">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-xl">Recent Collections</CardTitle>
                  <Badge variant="neutral" className="font-mono">
                    {data.totalCollections}
                    {' '}
                    ITEMS
                  </Badge>
                </div>
                <CardDescription>
                  最近在看 / 在读（来自 collections.yaml）
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-3 gap-3">
                {data.latestCollections.slice(0, 3).map(item => (
                  <div
                    key={`${item.year}-${item.name}`}
                    className="group overflow-hidden rounded-base border-2 border-border bg-background shadow-shadow transition-transform hover:-translate-y-0.5"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden border-b-2 border-border bg-secondary-background">
                      <img
                        src={item.cover}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      {item.rating !== undefined && (
                        <span className="absolute top-1.5 right-1.5 rounded-base border-2 border-border bg-[#FACC00] px-1.5 py-0.5 font-mono text-[10px] font-heading text-black">
                          ★
                          {' '}
                          {item.rating}
                        </span>
                      )}
                    </div>
                    <p className="truncate px-2 py-1.5 text-xs font-heading" title={item.name}>
                      {item.name}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}
