import { ArrowUpRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export interface GhfindRepoItem {
  name: string
  stars: string
  commits: number
  prs: number
  dotColor?: string
}

export interface GhfindPassCardProps {
  href: string
  handle: string
  displayName?: string
  avatar?: string
  version?: string
  level: number
  tier: string
  rank: string
  totalUsers: string
  percentile: string
  bio?: string
  scoredAt?: string
  tags?: string[]
  repos: GhfindRepoItem[]
  className?: string
}

/**
 * Clickable Neobrutalism two-part pass ticket summarizing a ghfind.com profile.
 */
export function GhfindPassCard({
  href,
  handle,
  displayName,
  avatar = '/avatar.png',
  version = 'v20',
  level,
  tier,
  rank,
  totalUsers,
  percentile,
  bio,
  scoredAt,
  tags = [],
  repos,
  className,
}: GhfindPassCardProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`打开 @${handle} 的 ghfind.com 主页`}
      className={cn(
        'not-prose group my-7 block overflow-hidden rounded-base border-2 border-border bg-secondary-background text-foreground no-underline shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
    >
      <div className="flex flex-row items-stretch">
        {/* Left pass stub */}
        <div className="bg-dot-grid flex w-[88px] shrink-0 flex-col items-center justify-between gap-1.5 border-r-2 border-dashed border-border p-2.5 sm:w-[152px] sm:gap-2 sm:p-3.5">
          <div className="flex w-full items-center justify-center font-mono text-[8px] font-heading tracking-[0.14em] text-foreground/65 sm:justify-between sm:text-[9px]">
            <span className="sm:hidden">GHFIND</span>
            <span className="hidden sm:inline">GHFIND · PASS</span>
            <span className="hidden sm:inline">{version}</span>
          </div>

          <div className="relative flex size-[60px] items-center justify-center sm:size-[88px]">
            <svg
              viewBox="0 0 140 140"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full text-foreground/25"
            >
              <ellipse
                cx="70"
                cy="70"
                rx="64"
                ry="26"
                transform="rotate(-22 70 70)"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <ellipse
                cx="70"
                cy="70"
                rx="58"
                ry="22"
                transform="rotate(18 70 70)"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeDasharray="3 3"
              />
              <circle cx="18" cy="88" r="5" fill="#FF5E7E" stroke="var(--border)" strokeWidth="1.5" />
              <circle cx="122" cy="52" r="4" fill="#5294FF" stroke="var(--border)" strokeWidth="1.5" />
              <circle cx="110" cy="96" r="3.5" fill="#00DC82" stroke="var(--border)" strokeWidth="1.5" />
            </svg>
            <img
              src={avatar}
              alt={displayName ?? handle}
              loading="lazy"
              decoding="async"
              className="relative size-10 rounded-full border-2 border-border bg-secondary-background object-cover shadow-[2px_2px_0px_0px_var(--border)] transition-transform duration-300 group-hover:scale-105 sm:size-13"
            />
          </div>

          <span className="inline-block -rotate-2 whitespace-nowrap rounded-base border-2 border-dashed border-border bg-[#FACC00] px-1.5 py-0.5 font-mono text-[8px] font-heading tracking-wider text-black sm:text-[9px]">
            <span className="sm:hidden">
              LV.
              {level}
            </span>
            <span className="hidden sm:inline">
              VOYAGE
              {' '}
              {tier}
              {' '}
              LV.
              {level}
            </span>
          </span>
        </div>

        {/* Right main pass details */}
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5 p-2.5 sm:gap-2 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-baseline gap-2">
              <span className="truncate text-sm font-heading leading-tight tracking-tight text-foreground sm:text-lg">
                @
                {handle}
              </span>
              {displayName && (
                <span className="hidden shrink-0 text-xs font-heading text-foreground/65 sm:inline">
                  {displayName}
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Badge className="whitespace-nowrap bg-main px-1.5 py-0.5 font-mono text-[9px] font-heading text-main-foreground sm:text-[10px]">
                Lv.
                {level}
                {' · '}
                {tier}
              </Badge>
              <ArrowUpRight className="size-3.5 shrink-0 text-foreground/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
            </div>
          </div>

          <div className="space-y-0.5">
            <p className="truncate font-mono text-[10px] text-foreground/70 sm:text-[11px]">
              {rank}
              {' / 共 '}
              {totalUsers}
              {' 人 · 击败 '}
              <strong className="text-foreground">{percentile}</strong>
            </p>
            {(bio || scoredAt) && (
              <div className="hidden min-w-0 items-baseline gap-2 sm:flex">
                {bio && (
                  <p className="truncate text-xs font-heading text-foreground/85">
                    {bio}
                  </p>
                )}
                {scoredAt && (
                  <span className="hidden shrink-0 font-mono text-[10px] text-foreground/50 md:inline">
                    评分于
                    {' '}
                    {scoredAt}
                  </span>
                )}
              </div>
            )}
          </div>

          {tags.length > 0 && (
            <div className="hidden flex-wrap gap-x-2.5 gap-y-0.5 font-mono text-[10px] text-foreground/60 sm:flex">
              {tags.map(tag => (
                <span key={tag}>
                  #
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="pt-0.5">
            <div className="mb-1 flex items-center justify-between border-b border-border/80 pb-0.5 font-mono text-[8px] font-heading tracking-[0.12em] text-foreground/60 sm:text-[9px]">
              <span>ACTIVE REPOSITORIES</span>
              <span>IMPACT</span>
            </div>

            <ul className="space-y-1">
              {repos.map(repo => (
                <li
                  key={repo.name}
                  className="flex min-w-0 items-center gap-1.5 sm:gap-2"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: repo.dotColor ?? '#5294FF' }}
                    className="size-1.5 shrink-0 rounded-full border border-border"
                  />
                  <span className="min-w-0 truncate font-mono text-[10px] font-heading text-foreground sm:text-[11px]">
                    {repo.name}
                  </span>
                  <span
                    aria-hidden="true"
                    className="min-w-2 flex-1 sm:border-b sm:border-dotted sm:border-foreground/25"
                  />
                  <span className="shrink-0 font-mono text-[10px] text-foreground/70">
                    ★
                    {repo.stars}
                    <span className="hidden sm:inline">
                      {' · '}
                      {repo.commits}
                      {' commits · '}
                      {repo.prs}
                      {' PRs'}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </a>
  )
}
