import { ArrowDownWideNarrow, Clock, Search, Star } from 'lucide-react'
import { Fragment, useMemo, useState } from 'react'
import { CollectionShareDialog } from '@/components/collections/CollectionShareDialog'
import { BlurhashImage } from '@/components/common/BlurhashImage'
import { SiteShell } from '@/components/layout/SiteShell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { CollectionStatus, CollectionYearGroup } from '@/lib/collections'
import { cn } from '@/lib/utils'

type StatusFilter = 'all' | CollectionStatus
type SortMode = 'latest' | 'rating'

const STATUS_OPTIONS: Array<{ id: StatusFilter, label: string }> = [
  { id: 'all', label: '全部' },
  { id: 'in_progress', label: '进行中' },
  { id: 'completed', label: '已完成' },
  { id: 'wishlist', label: '想看' },
]

export function CollectionsView({
  years,
  totalCount,
}: {
  years: CollectionYearGroup[]
  totalCount: number
}) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [sortMode, setSortMode] = useState<SortMode>('latest')
  const [query, setQuery] = useState('')

  const hasActiveFilter = query.trim() !== '' || statusFilter !== 'all'

  const itemsByYear = useMemo(
    () => new Map(years.map(group => [group.year, group.items])),
    [years],
  )

  const filteredYears = useMemo(() => {
    const q = query.trim().toLowerCase()
    return years
      .map((group) => {
        const filtered = group.items.filter((item) => {
          if (statusFilter !== 'all' && item.status !== statusFilter)
            return false
          if (!q)
            return true
          return (
            item.displayName.toLowerCase().includes(q)
            || item.name.toLowerCase().includes(q)
          )
        })

        const items = sortMode === 'rating'
          ? [...filtered].sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1))
          : filtered

        return { year: group.year, items }
      })
      .filter(group => group.items.length > 0)
  }, [years, statusFilter, sortMode, query])

  const filteredCount = useMemo(
    () => filteredYears.reduce((sum, group) => sum + group.items.length, 0),
    [filteredYears],
  )

  return (
    <SiteShell currentPath="/collections">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge className="bg-main font-mono text-main-foreground">
              共
              {' '}
              {totalCount}
              {' '}
              部
            </Badge>
            {hasActiveFilter && (
              <Badge variant="neutral" className="font-mono">
                筛选
                {' '}
                {filteredCount}
                {' '}
                部
              </Badge>
            )}
          </div>

          <h1 className="text-4xl font-heading tracking-tight sm:text-5xl">
            收藏
          </h1>
          <p className="mt-1.5 text-sm opacity-75">
            看过的电影、追过的剧集，以及读过的书。
          </p>

          <div className="mt-5 flex flex-col gap-3 border-t-2 border-border pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 opacity-60" />
              <Input
                type="search"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="搜索作品名称..."
                aria-label="搜索收藏作品"
                className="pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="状态筛选">
                {STATUS_OPTIONS.map((option) => {
                  const active = statusFilter === option.id
                  return (
                    <Button
                      key={option.id}
                      size="sm"
                      variant={active ? 'default' : 'neutral'}
                      onClick={() => setStatusFilter(option.id)}
                      aria-pressed={active}
                      className={cn(
                        'font-mono',
                        !active && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                      )}
                    >
                      {option.label}
                    </Button>
                  )
                })}
              </div>

              <div className="flex items-center gap-1.5" role="group" aria-label="排序方式">
                <Button
                  size="sm"
                  variant={sortMode === 'latest' ? 'default' : 'neutral'}
                  onClick={() => setSortMode('latest')}
                  aria-pressed={sortMode === 'latest'}
                  className={cn(
                    'font-mono',
                    sortMode !== 'latest' && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                  )}
                >
                  <Clock className="size-3.5" />
                  最新
                </Button>
                <Button
                  size="sm"
                  variant={sortMode === 'rating' ? 'default' : 'neutral'}
                  onClick={() => setSortMode('rating')}
                  aria-pressed={sortMode === 'rating'}
                  className={cn(
                    'font-mono',
                    sortMode !== 'rating' && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                  )}
                >
                  <ArrowDownWideNarrow className="size-3.5" />
                  评分 ↓
                </Button>
              </div>
            </div>
          </div>
        </div>

        {filteredYears.length === 0 && (
          <div className="rounded-base border-2 border-border bg-secondary-background p-10 text-center font-mono text-sm shadow-shadow">
            没有找到匹配的作品
          </div>
        )}

        <div className="space-y-10">
          {filteredYears.map(group => (
            <section key={group.year} id={`year-${group.year}`} className="scroll-mt-20 space-y-4">
              <div className="flex items-center gap-3">
                <span className="rounded-base border-2 border-border bg-main px-3 py-1 font-mono text-base font-heading text-main-foreground shadow-[2px_2px_0px_0px_var(--border)]">
                  {group.year}
                </span>
                <span className="font-mono text-xs opacity-70">
                  {group.items.length}
                  {' '}
                  部
                </span>
                <span className="h-0.5 flex-1 bg-border/25" aria-hidden="true" />
                <CollectionShareDialog
                  year={group.year}
                  items={itemsByYear.get(group.year) ?? group.items}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {group.items.map(item => (
                  <figure
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
                  >
                    <div
                      className="relative aspect-[2/3] overflow-hidden border-b-2 border-border bg-background bg-cover bg-center"
                      style={item.placeholderBg ? { backgroundImage: item.placeholderBg } : undefined}
                    >
                      <BlurhashImage
                        src={item.cover}
                        alt={item.displayName}
                      />

                      {item.status === 'in_progress' && (
                        <span className="absolute top-2 left-2 rounded-base border-2 border-border bg-[#FACC00] px-1.5 py-0.5 font-mono text-[10px] font-heading text-black">
                          进行中
                        </span>
                      )}

                      {item.status === 'wishlist' && (
                        <span className="absolute top-2 left-2 rounded-base border-2 border-border bg-secondary-background/95 px-1.5 py-0.5 font-mono text-[10px] font-heading text-foreground">
                          想看
                        </span>
                      )}

                      {item.rating != null && (
                        <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-base border-2 border-border bg-secondary-background/95 px-1.5 py-0.5 font-mono text-[11px] font-heading text-foreground">
                          <Star className="size-3 fill-[#FACC00] text-[#FACC00]" />
                          {item.rating.toFixed(1)}
                        </span>
                      )}
                    </div>

                    <figcaption className="flex flex-1 flex-col justify-between gap-1.5 p-3">
                      <div
                        className="text-sm font-heading leading-snug"
                        title={item.displayName}
                      >
                        {item.nameLines.map((line, lineIdx) => (
                          <Fragment key={`${item.id}-line-${lineIdx}`}>
                            {lineIdx > 0 && <br />}
                            <span>{line}</span>
                          </Fragment>
                        ))}
                      </div>
                      {item.dateLabel && (
                        <div className="font-mono text-[11px] opacity-70">
                          {item.dateLabel}
                        </div>
                      )}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </SiteShell>
  )
}
