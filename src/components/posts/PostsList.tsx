import { ArrowUpRight, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { SiteShell } from '@/components/layout/SiteShell'
import { Badge } from '@/components/ui/badge'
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

export function PostsList({ posts }: { posts: PostSummary[] }) {
  const [query, setQuery] = useState('')

  const hasActiveFilter = query.trim() !== ''

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q)
      return posts

    return posts.filter(post => (
      post.title.toLowerCase().includes(q)
      || (post.summary?.toLowerCase().includes(q) ?? false)
      || post.postId.includes(q)
    ))
  }, [posts, query])

  return (
    <SiteShell currentPath="/posts">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge className="bg-main font-mono text-main-foreground">
              共
              {' '}
              {posts.length}
              {' '}
              篇
            </Badge>
            {hasActiveFilter && (
              <Badge variant="neutral" className="font-mono">
                筛选
                {' '}
                {filteredPosts.length}
                {' '}
                篇
              </Badge>
            )}
          </div>
          <h1 className="text-4xl font-heading tracking-tight sm:text-5xl">
            博客
          </h1>
          <p className="mt-1.5 text-sm opacity-75">
            技术实践、开源随笔与年终复盘。
          </p>

          <div className="mt-5 border-t-2 border-border pt-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 opacity-60" />
              <Input
                type="search"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="搜索文章标题或摘要..."
                aria-label="搜索博客文章"
                className="pl-9"
              />
            </div>
          </div>
        </div>

        {filteredPosts.length === 0 && (
          <div className="rounded-base border-2 border-border bg-secondary-background p-10 text-center font-mono text-sm shadow-shadow">
            没有找到匹配的文章
          </div>
        )}

        {filteredPosts.length > 0 && (
          <div className="space-y-6">
            {filteredPosts[0] && (
              <a
                href={`/posts/${filteredPosts[0].postId}`}
                className="group block rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
              >
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <Badge className="bg-[#05E17A] font-mono text-black">最新</Badge>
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
                        <Badge className="bg-main font-mono text-main-foreground">
                          {post.year}
                        </Badge>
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
      </div>
    </SiteShell>
  )
}
