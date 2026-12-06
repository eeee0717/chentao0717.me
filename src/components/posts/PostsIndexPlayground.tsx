import { ArrowUpRight, LayoutGrid, List, Search, Sparkles, Terminal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { SiteShell } from '@/components/layout/SiteShell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { PostSummary } from '@/lib/post-types'
import { formatPostDate } from '@/lib/post-types'
import { cn } from '@/lib/utils'

type PostsVariant = 'strips' | 'cards' | 'index'
type LangFilter = 'all' | 'zh' | 'en'

const VARIANTS: Array<{
  id: PostsVariant
  label: string
  icon: typeof List
}> = [
  { id: 'strips', label: 'V1 · Strips', icon: List },
  { id: 'cards', label: 'V2 · Cards', icon: LayoutGrid },
  { id: 'index', label: 'V3 · Index', icon: Terminal },
]

function isPostsVariant(value: string | null): value is PostsVariant {
  return value === 'strips' || value === 'cards' || value === 'index'
}

export function PostsIndexPlayground({ posts }: { posts: PostSummary[] }) {
  const [variant, setVariant] = useState<PostsVariant>('strips')
  const [lang, setLang] = useState<LangFilter>('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('v')
    if (isPostsVariant(param))
      setVariant(param)
  }, [])

  function selectVariant(next: PostsVariant) {
    setVariant(next)
    const url = new URL(window.location.href)
    url.searchParams.set('v', next)
    window.history.replaceState({}, '', url.toString())
  }

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase()
    return posts.filter((post) => {
      if (lang === 'zh' && post.lang !== 'zh')
        return false
      if (lang === 'en' && post.lang === 'zh')
        return false
      if (!q)
        return true
      return (
        post.title.toLowerCase().includes(q)
        || (post.summary?.toLowerCase().includes(q) ?? false)
        || post.postId.includes(q)
      )
    })
  }, [posts, lang, query])

  const groupedByYear = useMemo(() => {
    const groups: Array<{ year: string, items: PostSummary[] }> = []
    for (const post of filteredPosts) {
      const last = groups[groups.length - 1]
      if (!last || last.year !== post.year)
        groups.push({ year: post.year, items: [post] })
      else
        last.items.push(post)
    }
    return groups
  }, [filteredPosts])

  const switcher = (
    <div className="flex flex-wrap items-center gap-1.5" role="region" aria-label="Blogs layout switcher">
      {VARIANTS.map(({ id, label, icon: Icon }) => {
        const active = variant === id
        return (
          <Button
            key={id}
            size="xs"
            variant={active ? 'default' : 'neutral'}
            onClick={() => selectVariant(id)}
            aria-pressed={active}
            className={cn(
              'font-mono',
              !active && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
            )}
          >
            <Icon className="size-3.5" />
            <span>{label}</span>
          </Button>
        )
      })}
    </div>
  )

  return (
    <SiteShell currentPath="/posts" footerExtra={switcher}>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge className="bg-main font-mono text-main-foreground">
                  ARCHIVE //
                  {' '}
                  {posts.length}
                  {' '}
                  POSTS
                </Badge>
                <Badge variant="neutral" className="font-mono">
                  {filteredPosts.length}
                  {' '}
                  SHOWN
                </Badge>
              </div>
              <h1 className="text-4xl font-heading tracking-tight sm:text-5xl">
                Blogs
              </h1>
              <p className="mt-1.5 text-sm opacity-75">
                技术实践、开源随笔与年终复盘。可切换下方 3 种版式预览效果。
              </p>
            </div>

            {switcher}
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t-2 border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 opacity-60" />
              <Input
                type="search"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="Search title or summary..."
                aria-label="Search blog posts"
                className="pl-9"
              />
            </div>

            <div className="flex items-center gap-1.5" role="group" aria-label="Language filter">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'zh', label: '中文' },
                  { id: 'en', label: 'EN' },
                ] as const
              ).map((item) => {
                const active = lang === item.id
                return (
                  <Button
                    key={item.id}
                    size="sm"
                    variant={active ? 'default' : 'neutral'}
                    onClick={() => setLang(item.id)}
                    aria-pressed={active}
                    className={cn(
                      'font-mono',
                      !active && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                    )}
                  >
                    {item.label}
                  </Button>
                )
              })}
            </div>
          </div>
        </div>

        {filteredPosts.length === 0 && (
          <div className="rounded-base border-2 border-border bg-secondary-background p-10 text-center font-mono text-sm shadow-shadow">
            No matching posts found.
          </div>
        )}

        {filteredPosts.length > 0 && variant === 'strips' && (
          <div className="space-y-8">
            {groupedByYear.map(group => (
              <section key={group.year} className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="rounded-base border-2 border-border bg-[#FACC00] px-3 py-1 font-mono text-base font-heading text-black shadow-[2px_2px_0px_0px_var(--border)]">
                    {group.year}
                  </span>
                  <span className="font-mono text-xs opacity-70">
                    {group.items.length}
                    {' '}
                    posts
                  </span>
                  <span className="h-0.5 flex-1 bg-border/25" aria-hidden="true" />
                </div>

                <div className="space-y-2.5">
                  {group.items.map(post => (
                    <a
                      key={post.postId}
                      href={`/posts/${post.postId}`}
                      className="group flex flex-col justify-between gap-2 rounded-base border-2 border-border bg-secondary-background px-4 py-3.5 shadow-shadow transition-all hover:translate-x-1 hover:translate-y-1 hover:bg-main hover:text-main-foreground hover:shadow-none sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <span className="font-heading text-base sm:text-lg">
                          {post.title}
                        </span>
                        <span
                          className={cn(
                            'rounded-base border-2 border-border px-1.5 py-0.5 font-mono text-[10px] font-heading',
                            post.lang === 'zh'
                              ? 'bg-[#FACC00] text-black'
                              : 'bg-[#05E17A] text-black',
                          )}
                        >
                          {post.lang === 'zh' ? '中文' : 'EN'}
                        </span>
                        {post.ai && post.summary && (
                          <span className="inline-flex items-center gap-1 rounded-base border-2 border-border bg-background px-1.5 py-0.5 font-mono text-[10px] font-heading text-foreground">
                            <Sparkles className="size-2.5" />
                            AI
                          </span>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2 font-mono text-xs opacity-80">
                        <span>{formatPostDate(post.dateStr, false)}</span>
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
                </div>
              </section>
            ))}
          </div>
        )}

        {filteredPosts.length > 0 && variant === 'cards' && (
          <div className="space-y-6">
            {filteredPosts[0] && (
              <a
                href={`/posts/${filteredPosts[0].postId}`}
                className="group block rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
              >
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <Badge className="bg-[#05E17A] font-mono text-black">LATEST</Badge>
                  <Badge variant="neutral" className="font-mono">
                    {filteredPosts[0].year}
                  </Badge>
                  <Badge variant="neutral" className="font-mono">
                    {formatPostDate(filteredPosts[0].dateStr)}
                  </Badge>
                  {filteredPosts[0].duration && (
                    <Badge variant="neutral" className="font-mono">
                      {filteredPosts[0].duration}
                    </Badge>
                  )}
                </div>
                <h2 className="text-2xl font-heading group-hover:underline sm:text-3xl">
                  {filteredPosts[0].title}
                </h2>
                {filteredPosts[0].summary && (
                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed opacity-80">
                    {filteredPosts[0].summary}
                  </p>
                )}
              </a>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredPosts.slice(1).map(post => (
                <a
                  key={post.postId}
                  href={`/posts/${post.postId}`}
                  className="group block"
                >
                  <Card className="h-full justify-between bg-secondary-background transition-all group-hover:translate-x-1 group-hover:translate-y-1 group-hover:shadow-none">
                    <CardHeader className="gap-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Badge className="bg-main font-mono text-main-foreground">
                            {post.year}
                          </Badge>
                          <Badge variant="neutral" className="font-mono">
                            {post.lang === 'zh' ? '中文' : 'EN'}
                          </Badge>
                        </div>
                        <ArrowUpRight className="size-4 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                      <CardTitle className="text-xl leading-snug group-hover:underline">
                        {post.title}
                      </CardTitle>
                      {post.summary && (
                        <CardDescription className="line-clamp-2 leading-relaxed opacity-80">
                          {post.summary}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardFooter className="border-t-2 border-border pt-3 font-mono text-xs opacity-75">
                      <span>{formatPostDate(post.dateStr)}</span>
                      {post.duration && (
                        <span className="ml-2">
                          ·
                          {' '}
                          {post.duration}
                        </span>
                      )}
                    </CardFooter>
                  </Card>
                </a>
              ))}
            </div>
          </div>
        )}

        {filteredPosts.length > 0 && variant === 'index' && (
          <div className="overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow">
            <div className="flex items-center justify-between border-b-2 border-border bg-main px-4 py-2.5 text-main-foreground">
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full border-2 border-border bg-secondary-background" />
                <span className="size-2.5 rounded-full border-2 border-border bg-[#FACC00]" />
                <span className="size-2.5 rounded-full border-2 border-border bg-[#05E17A]" />
              </div>
              <span className="font-mono text-xs font-heading">
                posts/ —
                {' '}
                {filteredPosts.length}
                {' '}
                entries
              </span>
              <Terminal className="size-4" />
            </div>

            <div className="divide-y divide-white/10 bg-[#14171f] p-3 font-mono text-xs text-[#e6edf3]">
              {filteredPosts.map((post, idx) => (
                <a
                  key={post.postId}
                  href={`/posts/${post.postId}`}
                  className="group flex items-center justify-between gap-3 rounded-base px-3 py-2.5 transition-colors hover:bg-white/10"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="w-6 shrink-0 text-[#FACC00]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate text-sm text-white/95 group-hover:text-white">
                      {post.title}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 text-[11px] text-white/65">
                    <span className="hidden rounded border border-white/20 px-1.5 py-0.5 sm:inline">
                      {post.lang === 'zh' ? 'ZH' : 'EN'}
                    </span>
                    {post.duration && <span className="hidden w-12 text-right sm:inline">{post.duration}</span>}
                    <span className="w-24 text-right">{post.dateStr}</span>
                    <ArrowUpRight className="size-3.5 text-[#7ee787]" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </SiteShell>
  )
}
