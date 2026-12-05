import { ArrowUpRight, BookOpen, Camera, Compass, FolderGit2, Layers } from 'lucide-react'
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
import type { HomeData } from '@/lib/home-types'
import { OSS_PROJECTS, SOCIAL_LINKS } from '@/lib/home-types'

interface HomeVariantProps {
  data: HomeData
}

export function HomeBento({ data }: HomeVariantProps) {
  return (
    <div className="bg-dot-grid flex min-h-0 flex-1 items-center">
      <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <Card className="justify-between bg-secondary-background lg:col-span-7">
            <CardHeader className="gap-3.5">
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
                <span className="mt-2 block w-fit rounded-base border-2 border-border bg-main px-3 py-1 text-main-foreground shadow-shadow">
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
                , contributor to OpenCLI, scratch &amp; BewlyBewly. Outside of code, I shoot photos and travel — currently in
                {' '}
                {data.currentCity}
                .
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2.5">
                <Button
                  size="sm"
                  onClick={event => event.preventDefault()}
                  title="Blog 将在 Phase 1 迁移"
                >
                  <BookOpen />
                  Blog ·
                  {' '}
                  {data.totalPosts}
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
                  Collections ·
                  {' '}
                  {data.totalCollections}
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
            <div className="flex flex-1 flex-col overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow">
              <div className="flex items-center justify-between border-b-2 border-border bg-main px-3.5 py-2 text-main-foreground">
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full border-2 border-border bg-secondary-background" />
                  <span className="size-2.5 rounded-full border-2 border-border bg-[#FACC00]" />
                  <span className="size-2.5 rounded-full border-2 border-border bg-[#05E17A]" />
                </div>
                <span className="font-mono text-xs font-heading tracking-wide">
                  avatar.ascii // LIVE
                </span>
                <Camera className="size-3.5" />
              </div>

              <div className="flex flex-1 items-center justify-center bg-background/60 p-3">
                <AvatarAscii masked={false} className="mx-auto max-w-[230px] xl:max-w-[265px]" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col justify-between rounded-base border-2 border-border bg-[#FACC00] p-3.5 text-black shadow-shadow">
                <span className="font-mono text-[11px] font-heading uppercase opacity-80">
                  Footprints
                </span>
                <p className="mt-1 text-lg font-heading leading-tight">
                  {data.totalPlaces}
                  {' '}
                  Cities
                </p>
              </div>

              <a
                href="https://space.bilibili.com/52423255"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-base border-2 border-border bg-secondary-background p-3.5 shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-main hover:text-main-foreground hover:shadow-none"
              >
                <span className="flex items-center justify-between font-mono text-[11px] font-heading uppercase opacity-75">
                  Video Log
                  <ArrowUpRight className="size-3.5" />
                </span>
                <p className="mt-1 text-lg font-heading leading-tight">
                  Bilibili Coding
                </p>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
