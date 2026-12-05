import { ArrowUpRight, Check, Copy, Terminal } from 'lucide-react'
import { useState } from 'react'
import type { HomeData } from '@/lib/home-types'
import { cn } from '@/lib/utils'
import { formatDate } from '@/logics'

type TerminalTab = 'posts.log' | 'stack.ts'

const TERMINAL_TABS: TerminalTab[] = ['posts.log', 'stack.ts']

export function TerminalProfileCard({
  data,
  className,
}: {
  data: HomeData
  className?: string
}) {
  const [activeTab, setActiveTab] = useState<TerminalTab>('posts.log')
  const [copied, setCopied] = useState(false)

  function handleCopyDomain() {
    if (typeof navigator !== 'undefined' && navigator.clipboard)
      navigator.clipboard.writeText('https://chentao0717.cn').catch(() => {})

    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div
      className={cn(
        'flex flex-1 flex-col overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-border bg-main px-3.5 py-2 text-main-foreground">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full border-2 border-border bg-secondary-background" />
          <span className="size-2.5 rounded-full border-2 border-border bg-[#FACC00]" />
          <span className="size-2.5 rounded-full border-2 border-border bg-[#05E17A]" />
        </div>
        <span className="truncate font-mono text-xs font-heading tracking-wide">
          chentao@hangzhou ~ %
        </span>
        <button
          type="button"
          onClick={handleCopyDomain}
          title="Copy site URL"
          aria-label="Copy site URL"
          className="inline-flex items-center gap-1 rounded-base border-2 border-border bg-secondary-background px-1.5 py-0.5 font-mono text-[10px] font-heading text-foreground transition-colors hover:bg-[#FACC00] hover:text-black"
        >
          {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
          <span>{copied ? 'Copied!' : 'URL'}</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 border-b-2 border-border bg-background px-3 py-2">
        <Terminal className="mr-1 size-3.5 shrink-0 opacity-70" />
        {TERMINAL_TABS.map((tab) => {
          const active = activeTab === tab
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              aria-pressed={active}
              className={cn(
                'rounded-base border-2 px-2 py-0.5 font-mono text-xs font-heading transition-colors',
                active
                  ? 'border-border bg-main text-main-foreground'
                  : 'border-transparent text-foreground/75 hover:border-border hover:bg-secondary-background hover:text-foreground',
              )}
            >
              {tab}
            </button>
          )
        })}
      </div>

      <div className="flex flex-1 flex-col bg-[#14171f] p-4 font-mono text-xs leading-relaxed text-[#e6edf3]">
        <div className="grid flex-1">
          <div
            aria-hidden={activeTab !== 'posts.log'}
            className={cn(
              'col-start-1 row-start-1 space-y-2',
              activeTab === 'posts.log' ? 'visible' : 'invisible pointer-events-none select-none',
            )}
          >
            <p className="text-[#7ee787]">
              $ ls -t posts/ | head -
              {data.latestPosts.length}
            </p>
            <div className="space-y-1.5">
              {data.latestPosts.map(post => (
                <a
                  key={post.postId}
                  href={`/posts/${post.postId}`}
                  onClick={event => event.preventDefault()}
                  tabIndex={activeTab === 'posts.log' ? 0 : -1}
                  title={`${post.title}（博文详情页将在 Phase 1 迁移）`}
                  className="group flex items-center justify-between gap-2 rounded-base border border-white/15 bg-white/5 px-2.5 py-1.5 transition-colors hover:border-[#FACC00] hover:bg-white/10"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 text-[#FACC00]">
                      #
                      {post.postId}
                    </span>
                    <span className="truncate text-white/95 group-hover:text-white">
                      {post.title}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 text-[11px] text-white/60">
                    <span>{formatDate(post.date, false)}</span>
                    <ArrowUpRight className="size-3.5 text-[#7ee787]" />
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div
            aria-hidden={activeTab !== 'stack.ts'}
            className={cn(
              'col-start-1 row-start-1 space-y-1.5',
              activeTab === 'stack.ts' ? 'visible' : 'invisible pointer-events-none select-none',
            )}
          >
            <p className="text-[#7ee787]">$ cat stack.ts</p>
            <div className="space-y-1 pl-1">
              <p>
                <span className="text-[#ff7b72]">export const</span>
                {' '}
                <span className="text-[#79c0ff]">stack</span>
                {' = {'}
              </p>
              <p className="pl-3">
                <span className="text-[#d2a8ff]">languages</span>
                : [
                <span className="text-[#a5d6ff]">"TypeScript"</span>
                ,
                {' '}
                <span className="text-[#a5d6ff]">"Rust"</span>
                ,
                {' '}
                <span className="text-[#a5d6ff]">"C#"</span>
                ],
              </p>
              <p className="pl-3">
                <span className="text-[#d2a8ff]">web</span>
                : [
                <span className="text-[#a5d6ff]">"React"</span>
                ,
                {' '}
                <span className="text-[#a5d6ff]">"Astro"</span>
                ,
                {' '}
                <span className="text-[#a5d6ff]">"Tailwind"</span>
                ],
              </p>
              <p className="pl-3">
                <span className="text-[#d2a8ff]">editor</span>
                :
                {' '}
                <span className="text-[#a5d6ff]">"Neovim"</span>
                ,
              </p>
              <p className="pl-3">
                <span className="text-[#d2a8ff]">edge</span>
                :
                {' '}
                <span className="text-[#a5d6ff]">"Cloudflare Workers"</span>
                ,
              </p>
              <p>{'}'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
