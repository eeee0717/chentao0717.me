import { ArrowUpRight, Check, Copy, Terminal } from 'lucide-react'
import { useState } from 'react'
import type { HomeData } from '@/lib/home-types'
import { OSS_PROJECTS } from '@/lib/home-types'
import { cn } from '@/lib/utils'

type TerminalTab = 'whoami' | 'oss.sh' | 'now.md'

const TERMINAL_TABS: TerminalTab[] = ['whoami', 'oss.sh', 'now.md']

export function TerminalProfileCard({
  data,
  className,
}: {
  data: HomeData
  className?: string
}) {
  const [activeTab, setActiveTab] = useState<TerminalTab>('whoami')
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

      <div className="flex flex-1 flex-col justify-between bg-[#14171f] p-4 font-mono text-xs leading-relaxed text-[#e6edf3]">
        {activeTab === 'whoami' && (
          <div className="space-y-1.5">
            <p className="text-[#7ee787]">
              $ cat profile.ts
            </p>
            <div className="space-y-0.5 pl-1">
              <p>
                <span className="text-[#ff7b72]">export const</span>
                {' '}
                <span className="text-[#79c0ff]">me</span>
                {' = {'}
              </p>
              <p className="pl-3">
                <span className="text-[#d2a8ff]">name</span>
                :
                {' '}
                <span className="text-[#a5d6ff]">"槑囿脑袋"</span>
                ,
              </p>
              <p className="pl-3">
                <span className="text-[#d2a8ff]">role</span>
                :
                {' '}
                <span className="text-[#a5d6ff]">"Graduate Student"</span>
                ,
              </p>
              <p className="pl-3">
                <span className="text-[#d2a8ff]">core</span>
                :
                {' '}
                <span className="text-[#a5d6ff]">"CherryStudio"</span>
                ,
              </p>
              <p className="pl-3">
                <span className="text-[#d2a8ff]">base</span>
                :
                {' '}
                <span className="text-[#a5d6ff]">
                  "
                  {data.currentCity}
                  , CN"
                </span>
                ,
              </p>
              <p className="pl-3">
                <span className="text-[#d2a8ff]">stack</span>
                : [
                <span className="text-[#a5d6ff]">"TS"</span>
                ,
                {' '}
                <span className="text-[#a5d6ff]">"React"</span>
                ,
                {' '}
                <span className="text-[#a5d6ff]">"Rust"</span>
                ],
              </p>
              <p className="pl-3">
                <span className="text-[#d2a8ff]">stats</span>
                :
                {' '}
                {'{ '}
                posts:
                {' '}
                <span className="text-[#FACC00]">{data.totalPosts}</span>
                , items:
                {' '}
                <span className="text-[#FACC00]">{data.totalCollections}</span>
                , cities:
                {' '}
                <span className="text-[#FACC00]">{data.totalPlaces}</span>
                {' }'}
              </p>
              <p>{'}'}</p>
            </div>
          </div>
        )}

        {activeTab === 'oss.sh' && (
          <div className="space-y-2">
            <p className="text-[#7ee787]">$ ./list-contributions.sh</p>
            <div className="space-y-1.5">
              {OSS_PROJECTS.map(project => (
                <a
                  key={project.name}
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-base border border-white/15 bg-white/5 px-2.5 py-1.5 transition-colors hover:border-[#FACC00] hover:bg-white/10"
                >
                  <div className="min-w-0">
                    <span className="font-heading text-[#FACC00]">{project.name}</span>
                    <span className="ml-2 text-[11px] text-white/65">
                      [
                      {project.role}
                      ]
                    </span>
                  </div>
                  <ArrowUpRight className="size-3.5 shrink-0 text-[#7ee787]" />
                </a>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'now.md' && (
          <div className="space-y-2">
            <p className="text-[#7ee787]">$ cat now.md</p>
            <ul className="space-y-1.5 text-white/90">
              <li>
                <span className="text-[#FACC00]">[01]</span>
                {' '}
                Graduate degree research &amp; thesis
              </li>
              <li>
                <span className="text-[#FACC00]">[02]</span>
                {' '}
                CherryStudio core &amp; AI tooling
              </li>
              <li>
                <span className="text-[#FACC00]">[03]</span>
                {' '}
                Street &amp; travel photography around
                {' '}
                {data.currentCity}
              </li>
              <li>
                <span className="text-[#FACC00]">[04]</span>
                {' '}
                {data.totalCollections}
                {' '}
                movies &amp; books logged
              </li>
            </ul>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-2 text-[11px] text-white/65">
          <span>READY // CLOUDFLARE EDGE</span>
          <span className="inline-flex items-center gap-1">
            <span>_</span>
            <span className="inline-block h-3 w-1.5 animate-pulse bg-[#05E17A]" />
          </span>
        </div>
      </div>
    </div>
  )
}
