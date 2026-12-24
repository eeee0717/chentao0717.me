import type { ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ListTree,
  PenLine,
  Sparkles,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { SiteShell } from '@/components/layout/SiteShell'
import { ShareCardDialog } from '@/components/posts/ShareCardDialog'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import type { PostAuthorship, PostHeading, PostSummary } from '@/lib/post-types'
import { formatPostDate } from '@/lib/post-types'
import { cn } from '@/lib/utils'

const AUTHORSHIP_LABELS: Record<PostAuthorship, string> = {
  'human': '本文由人工撰写，无AI参与',
  'assisted': '本文由人工撰写，AI辅助修改',
  'ai-led': '本文由AI主写，人工审核修改',
  'ai': '本文由AI生成',
}

export function PostDetailShell({
  post,
  headings,
  prevPost,
  nextPost,
  isPrivate = false,
  children,
}: {
  post: PostSummary
  headings: PostHeading[]
  prevPost?: PostSummary
  nextPost?: PostSummary
  isPrivate?: boolean
  children: ReactNode
}) {
  const [summaryOpen, setSummaryOpen] = useState(true)
  const [tocOpen, setTocOpen] = useState(false)
  const [activeId, setActiveId] = useState<string>('')
  const articleRef = useRef<HTMLElement | null>(null)
  const authorship = post.authorship ?? 'human'

  const tocHeadings = useMemo(
    () => headings.filter(h => h.depth >= 2 && h.depth <= 3),
    [headings],
  )

  useEffect(() => {
    const container = articleRef.current
    if (!container || !tocHeadings.length)
      return

    const elements = tocHeadings
      .map(h => document.getElementById(h.slug))
      .filter((el): el is HTMLElement => Boolean(el))

    if (!elements.length)
      return

    setActiveId(elements[0].id)

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find(entry => entry.isIntersecting)
        if (visible?.target.id)
          setActiveId(visible.target.id)
      },
      { rootMargin: '-88px 0px -65% 0px', threshold: 0.1 },
    )

    elements.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [tocHeadings])

  useEffect(() => {
    const container = articleRef.current
    if (!container)
      return

    const codeBlocks = [...container.querySelectorAll('pre.astro-code')]
    const cleanups: Array<() => void> = []

    for (const pre of codeBlocks) {
      if (pre.closest('.not-prose') || pre.parentElement?.classList.contains('nb-code-wrap'))
        continue

      const wrapper = document.createElement('div')
      wrapper.className = 'nb-code-wrap'
      pre.parentNode?.insertBefore(wrapper, pre)
      wrapper.appendChild(pre)

      const copyBtn = document.createElement('button')
      copyBtn.type = 'button'
      copyBtn.textContent = '复制'
      copyBtn.className = 'absolute top-2.5 right-2.5 z-10 cursor-pointer rounded-base border-2 border-border bg-secondary-background px-2 py-0.5 font-mono text-[11px] font-heading text-foreground shadow-[2px_2px_0px_0px_var(--border)] transition-colors hover:bg-main hover:text-main-foreground'

      let timer: ReturnType<typeof setTimeout> | undefined
      const onClick = () => {
        const text = pre.textContent ?? ''
        navigator.clipboard?.writeText(text).catch(() => {})
        copyBtn.textContent = '已复制'
        if (timer)
          clearTimeout(timer)
        timer = setTimeout(() => {
          copyBtn.textContent = '复制'
        }, 1500)
      }

      copyBtn.addEventListener('click', onClick)
      wrapper.appendChild(copyBtn)

      cleanups.push(() => {
        copyBtn.removeEventListener('click', onClick)
        if (timer)
          clearTimeout(timer)
      })
    }

    return () => {
      cleanups.forEach(fn => fn())
    }
  }, [])

  function scrollToHeading(slug: string) {
    const el = document.getElementById(slug)
    if (!el)
      return
    const top = window.scrollY + el.getBoundingClientRect().top - 84
    window.scrollTo({ top, behavior: 'smooth' })
    setActiveId(slug)
  }

  const articleColumn = (
    <div
      className={cn(
        'mx-auto w-full max-w-3xl min-w-0 space-y-6',
        tocHeadings.length > 0 && 'xl:mx-0 xl:max-w-none',
      )}
    >
      <header className="relative rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {isPrivate
            ? (
              <a
                href="/"
                className={cn(buttonVariants({ variant: 'neutral', size: 'xs' }), 'font-mono')}
              >
                <ArrowLeft />
                首页
              </a>
              )
            : (
              <a
                href="/posts"
                className={cn(buttonVariants({ variant: 'neutral', size: 'xs' }), 'font-mono')}
              >
                <ArrowLeft />
                博客
              </a>
              )}
          {!isPrivate && <ShareCardDialog post={post} />}
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2 font-mono text-xs">
          <Badge className="bg-main text-main-foreground">
            {formatPostDate(post.dateStr)}
          </Badge>
          {post.duration && (
            <Badge variant="neutral">
              {post.duration}
            </Badge>
          )}
        </div>

        <h1 className="text-3xl font-heading leading-tight tracking-tight sm:text-4xl">
          {post.title}
        </h1>

        {post.ai && post.summary && (
          <div className="mt-5 overflow-hidden rounded-base border-2 border-border bg-background">
            <button
              type="button"
              onClick={() => setSummaryOpen(prev => !prev)}
              aria-expanded={summaryOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-2 bg-foreground/[0.04] px-3.5 py-2 text-left font-mono text-xs font-heading text-foreground/80 transition-colors hover:bg-foreground/[0.08] hover:text-foreground"
            >
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-main" />
                AI 摘要
              </span>
              <ChevronDown
                className={cn('size-4 transition-transform', summaryOpen && 'rotate-180')}
              />
            </button>
            {summaryOpen && (
              <p className="border-t-2 border-border/50 px-4 py-3 text-sm leading-relaxed text-foreground/80">
                {post.summary}
              </p>
            )}
          </div>
        )}
      </header>

      {tocHeadings.length > 0 && (
        <div className="overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow xl:hidden">
          <button
            type="button"
            onClick={() => setTocOpen(prev => !prev)}
            aria-expanded={tocOpen}
            className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-left font-mono text-xs font-heading"
          >
            <span className="inline-flex items-center gap-2">
              <ListTree className="size-4" />
              文章目录 (
              {tocHeadings.length}
              )
            </span>
            <ChevronDown
              className={cn('size-4 transition-transform', tocOpen && 'rotate-180')}
            />
          </button>
          {tocOpen && (
            <nav aria-label="文章目录" className="border-t-2 border-border bg-background p-3">
              <ul className="space-y-1 text-xs">
                {tocHeadings.map(heading => (
                  <li key={heading.slug} className={heading.depth === 3 ? 'pl-4' : ''}>
                    <button
                      type="button"
                      onClick={() => {
                        scrollToHeading(heading.slug)
                        setTocOpen(false)
                      }}
                      className={cn(
                        'w-full cursor-pointer rounded-base px-2.5 py-1.5 text-left transition-colors hover:bg-main hover:text-main-foreground',
                        activeId === heading.slug && 'bg-main font-heading text-main-foreground',
                      )}
                    >
                      {heading.text}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      )}

      <div className="relative rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow sm:p-9">
        <article
          ref={articleRef}
          lang={post.lang === 'en' ? 'en' : 'zh-CN'}
          className="nb-prose"
        >
          {children}
        </article>
        <div className="mt-8 flex items-center gap-2 border-t-2 border-dashed border-border/50 pt-4 font-mono text-xs text-foreground/70">
          {authorship === 'human' && <PenLine className="size-3.5 shrink-0 text-foreground/60" />}
          {authorship !== 'human' && <Sparkles className="size-3.5 shrink-0 text-main" />}
          <span>{AUTHORSHIP_LABELS[authorship]}</span>
        </div>
      </div>

      {(prevPost || nextPost) && (
        <nav aria-label="文章导航" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {prevPost
            ? (
              <a
                href={`/posts/${prevPost.postId}`}
                className="group flex flex-col justify-between gap-1.5 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
              >
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-heading opacity-70">
                  <ArrowLeft className="size-3" />
                  上一篇
                </span>
                <span className="line-clamp-1 font-heading text-sm group-hover:underline">
                  {prevPost.title}
                </span>
              </a>
              )
            : <div />}

          {nextPost && (
            <a
              href={`/posts/${nextPost.postId}`}
              className="group flex flex-col justify-between gap-1.5 rounded-base border-2 border-border bg-secondary-background p-4 text-right shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
            >
              <span className="inline-flex items-center justify-end gap-1 font-mono text-[11px] font-heading opacity-70">
                下一篇
                <ArrowRight className="size-3" />
              </span>
              <span className="line-clamp-1 font-heading text-sm group-hover:underline">
                {nextPost.title}
              </span>
            </a>
          )}
        </nav>
      )}
    </div>
  )

  return (
    <SiteShell currentPath={isPrivate ? '/private' : `/posts/${post.postId}`}>
      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 sm:py-10">
        {tocHeadings.length > 0
          ? (
            <div className="mx-auto grid grid-cols-1 items-start gap-6 xl:grid-cols-[220px_minmax(0,768px)_220px] xl:justify-center">
              <div className="hidden xl:block" aria-hidden="true" />
              {articleColumn}
              <aside className="hidden space-y-4 xl:sticky xl:top-20 xl:block">
                <div className="rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow">
                  <div className="mb-3 flex items-center gap-2 border-b-2 border-border pb-2 font-mono text-xs font-heading">
                    <ListTree className="size-3.5" />
                    文章目录
                  </div>
                  <nav aria-label="文章目录">
                    <ul className="max-h-[60vh] space-y-1 overflow-y-auto pr-1 text-xs">
                      {tocHeadings.map(heading => (
                        <li key={heading.slug} className={heading.depth === 3 ? 'pl-3' : ''}>
                          <button
                            type="button"
                            onClick={() => scrollToHeading(heading.slug)}
                            className={cn(
                              'w-full cursor-pointer rounded-base px-2 py-1 text-left leading-snug transition-colors hover:bg-main/20',
                              activeId === heading.slug
                                ? 'bg-main font-heading text-main-foreground'
                                : 'text-foreground/80',
                            )}
                          >
                            {heading.text}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>

                <Button
                  size="sm"
                  variant="neutral"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="w-full font-mono"
                >
                  <ArrowUp />
                  返回顶部
                </Button>
              </aside>
            </div>
            )
          : articleColumn}
      </div>
    </SiteShell>
  )
}
