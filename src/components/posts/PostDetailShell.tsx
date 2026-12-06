import type { ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Columns2,
  ListTree,
  Maximize2,
  Sparkles,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { SiteShell } from '@/components/layout/SiteShell'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import type { PostHeading, PostSummary } from '@/lib/post-types'
import { formatPostDate } from '@/lib/post-types'
import { cn } from '@/lib/utils'

type ReaderLayout = 'sidebar' | 'centered'

const READER_VARIANTS: Array<{
  id: ReaderLayout
  label: string
  icon: typeof Columns2
}> = [
  { id: 'sidebar', label: 'V1 · Sidebar', icon: Columns2 },
  { id: 'centered', label: 'V2 · Centered', icon: Maximize2 },
]

function isReaderLayout(value: string | null): value is ReaderLayout {
  return value === 'sidebar' || value === 'centered'
}

export function PostDetailShell({
  post,
  headings,
  prevPost,
  nextPost,
  children,
}: {
  post: PostSummary
  headings: PostHeading[]
  prevPost?: PostSummary
  nextPost?: PostSummary
  children: ReactNode
}) {
  const [layout, setLayout] = useState<ReaderLayout>('sidebar')
  const [summaryOpen, setSummaryOpen] = useState(true)
  const [tocOpen, setTocOpen] = useState(false)
  const [activeId, setActiveId] = useState<string>('')
  const articleRef = useRef<HTMLElement | null>(null)

  const tocHeadings = headings.filter(h => h.depth >= 2 && h.depth <= 3)

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('v')
    if (isReaderLayout(param))
      setLayout(param)
  }, [])

  function selectLayout(next: ReaderLayout) {
    setLayout(next)
    const url = new URL(window.location.href)
    url.searchParams.set('v', next)
    window.history.replaceState({}, '', url.toString())
  }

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
      if (pre.parentElement?.classList.contains('nb-code-wrap'))
        continue

      const wrapper = document.createElement('div')
      wrapper.className = 'nb-code-wrap'
      pre.parentNode?.insertBefore(wrapper, pre)
      wrapper.appendChild(pre)

      const copyBtn = document.createElement('button')
      copyBtn.type = 'button'
      copyBtn.textContent = 'Copy'
      copyBtn.className = 'absolute top-2.5 right-2.5 z-10 cursor-pointer rounded-base border-2 border-border bg-secondary-background px-2 py-0.5 font-mono text-[11px] font-heading text-foreground shadow-[2px_2px_0px_0px_var(--border)] transition-colors hover:bg-main hover:text-main-foreground'

      let timer: ReturnType<typeof setTimeout> | undefined
      const onClick = () => {
        const text = pre.textContent ?? ''
        navigator.clipboard?.writeText(text).catch(() => {})
        copyBtn.textContent = 'Copied!'
        if (timer)
          clearTimeout(timer)
        timer = setTimeout(() => {
          copyBtn.textContent = 'Copy'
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

  const layoutSwitcher = (
    <div className="flex flex-wrap items-center gap-1.5" role="region" aria-label="Reader layout switcher">
      {READER_VARIANTS.map(({ id, label, icon: Icon }) => {
        const active = layout === id
        return (
          <Button
            key={id}
            size="xs"
            variant={active ? 'default' : 'neutral'}
            onClick={() => selectLayout(id)}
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
    <SiteShell currentPath={`/posts/${post.postId}`} footerExtra={layoutSwitcher}>
      <div
        className={cn(
          'mx-auto px-4 py-8 sm:px-6 sm:py-10',
          layout === 'sidebar' ? 'max-w-5xl' : 'max-w-3xl',
        )}
      >
        <div
          className={cn(
            'grid grid-cols-1 items-start gap-6',
            layout === 'sidebar' && tocHeadings.length > 0 && 'lg:grid-cols-[minmax(0,1fr)_250px]',
          )}
        >
          <div className="min-w-0 space-y-6">
            <header className="rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow sm:p-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <a
                  href="/posts"
                  className={cn(buttonVariants({ variant: 'neutral', size: 'xs' }), 'font-mono')}
                >
                  <ArrowLeft />
                  Blogs
                </a>
                {layoutSwitcher}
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
                <Badge className={post.lang === 'zh' ? 'bg-[#FACC00] text-black' : 'bg-[#05E17A] text-black'}>
                  {post.lang === 'zh' ? '中文' : 'EN'}
                </Badge>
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
                    className="flex w-full cursor-pointer items-center justify-between gap-2 bg-[#FACC00] px-3.5 py-2 text-left font-mono text-xs font-heading text-black"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="size-3.5" />
                      AI SUMMARY
                    </span>
                    <ChevronDown
                      className={cn('size-4 transition-transform', summaryOpen && 'rotate-180')}
                    />
                  </button>
                  {summaryOpen && (
                    <p className="border-t-2 border-border px-4 py-3 text-sm leading-relaxed opacity-90">
                      {post.summary}
                    </p>
                  )}
                </div>
              )}
            </header>

            {layout === 'centered' && tocHeadings.length > 0 && (
              <div className="overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow">
                <button
                  type="button"
                  onClick={() => setTocOpen(prev => !prev)}
                  aria-expanded={tocOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-left font-mono text-xs font-heading"
                >
                  <span className="inline-flex items-center gap-2">
                    <ListTree className="size-4" />
                    TABLE OF CONTENTS (
                    {tocHeadings.length}
                    )
                  </span>
                  <ChevronDown
                    className={cn('size-4 transition-transform', tocOpen && 'rotate-180')}
                  />
                </button>
                {tocOpen && (
                  <nav aria-label="Table of contents" className="border-t-2 border-border bg-background p-3">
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

            <div className="rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow sm:p-9">
              <article
                ref={articleRef}
                lang={post.lang === 'zh' ? 'zh-CN' : 'en'}
                className="nb-prose"
              >
                {children}
              </article>
            </div>

            {(prevPost || nextPost) && (
              <nav aria-label="Post navigation" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {prevPost
                  ? (
                    <a
                      href={`/posts/${prevPost.postId}`}
                      className="group flex flex-col justify-between gap-1.5 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
                    >
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-heading opacity-70">
                        <ArrowLeft className="size-3" />
                        NEWER POST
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
                      OLDER POST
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

          {layout === 'sidebar' && tocHeadings.length > 0 && (
            <aside className="hidden space-y-4 lg:sticky lg:top-20 lg:block">
              <div className="rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow">
                <div className="mb-3 flex items-center gap-2 border-b-2 border-border pb-2 font-mono text-xs font-heading">
                  <ListTree className="size-3.5" />
                  CONTENTS
                </div>
                <nav aria-label="Table of contents">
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

              <div className="flex flex-col gap-2">
                <Button
                  size="sm"
                  variant="neutral"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="w-full font-mono"
                >
                  <ArrowUp />
                  Back to Top
                </Button>
                <a
                  href="/posts"
                  className={cn(buttonVariants({ variant: 'neutral', size: 'sm' }), 'w-full font-mono')}
                >
                  <ArrowLeft />
                  All Blogs
                </a>
              </div>
            </aside>
          )}
        </div>
      </div>
    </SiteShell>
  )
}
