import type { TouchEvent } from 'react'
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export interface PosterBentoItem {
  src: string
  alt?: string
  caption: string
  meta?: string
  accent?: string
}

export interface PosterBentoProps {
  title?: string
  badge?: string
  hero?: PosterBentoItem
  items: PosterBentoItem[]
  columns?: 2 | 4
  className?: string
}

const SERIAL_COLORS = ['#00DC82', '#FACC00', '#FF5E7E', '#5294FF'] as const

/**
 * Neobrutalism Bento wall displaying a featured hero poster above a portrait poster grid,
 * with uncropped original aspect ratios and a shared Lightbox dialog.
 */
export function PosterBento({
  title,
  hero,
  items,
  columns = 4,
  className,
}: PosterBentoProps) {
  const lightboxTouchRef = useRef<{ x: number, y: number } | null>(null)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

  const allItems = hero ? [hero, ...items] : items
  const totalCount = allItems.length
  const selectedItem = selectedIndex !== null ? allItems[selectedIndex] : undefined

  useEffect(() => {
    if (selectedIndex === null || totalCount === 0)
      return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setSelectedIndex(prev => (prev === null ? null : (prev - 1 + totalCount) % totalCount))
      }
      else if (event.key === 'ArrowRight') {
        event.preventDefault()
        setSelectedIndex(prev => (prev === null ? null : (prev + 1) % totalCount))
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedIndex, totalCount])

  if (totalCount === 0)
    return null

  function showPrevLightbox() {
    if (totalCount === 0)
      return
    setSelectedIndex(prev => (prev === null ? null : (prev - 1 + totalCount) % totalCount))
  }

  function showNextLightbox() {
    if (totalCount === 0)
      return
    setSelectedIndex(prev => (prev === null ? null : (prev + 1) % totalCount))
  }

  function handleLightboxTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1) {
      lightboxTouchRef.current = null
      return
    }
    const touch = event.touches[0]
    lightboxTouchRef.current = { x: touch.clientX, y: touch.clientY }
  }

  function handleLightboxTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = lightboxTouchRef.current
    lightboxTouchRef.current = null
    if (!start || totalCount <= 1 || event.changedTouches.length === 0)
      return

    const touch = event.changedTouches[0]
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy) * 1.2)
      return

    if (dx < 0)
      showNextLightbox()
    else
      showPrevLightbox()
  }

  function handleLightboxTouchCancel() {
    lightboxTouchRef.current = null
  }

  const lightboxCounter = selectedIndex !== null
    ? `${String(selectedIndex + 1).padStart(2, '0')} / ${String(totalCount).padStart(2, '0')}`
    : ''

  return (
    <section aria-label={title ?? '海报合集'} className={cn('not-prose my-7 space-y-3', className)}>
      {hero && (
        <button
          type="button"
          onClick={() => setSelectedIndex(0)}
          aria-label={`查看原图：${hero.alt ?? hero.caption}`}
          className="group block w-full cursor-pointer overflow-hidden rounded-base border-2 border-border bg-secondary-background text-left shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="bg-dot-grid relative p-2.5 sm:p-3.5">
            <img
              src={hero.src}
              alt={hero.alt ?? hero.caption}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="mx-auto block max-h-[340px] w-auto max-w-full rounded-[3px] border-2 border-border bg-background object-contain transition-transform duration-300 group-hover:scale-[1.01] sm:max-h-[400px]"
            />
            <span
              aria-hidden="true"
              className="absolute top-4 right-4 inline-flex size-7 items-center justify-center rounded-[3px] border-2 border-border bg-secondary-background text-foreground opacity-0 shadow-[2px_2px_0px_0px_var(--border)] transition-opacity duration-200 group-hover:opacity-100"
            >
              <Expand className="size-3.5" />
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 border-t-2 border-border bg-secondary-background px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <span
                style={{ backgroundColor: hero.accent ?? SERIAL_COLORS[0] }}
                className="shrink-0 rounded-[3px] border-2 border-border px-1.5 py-0.5 font-mono text-[10px] font-heading leading-none text-black"
              >
                NO.01
              </span>
              <span className="truncate text-xs font-heading text-foreground">
                {hero.caption}
              </span>
            </div>
            {hero.meta && (
              <span className="shrink-0 font-mono text-[11px] text-foreground/65">
                {hero.meta}
              </span>
            )}
          </div>
        </button>
      )}

      {items.length > 0 && (
        <div
          className={cn(
            'grid grid-cols-2 gap-2.5 sm:gap-3',
            columns === 4 ? 'sm:grid-cols-4' : 'sm:grid-cols-2',
          )}
        >
          {items.map((item, idx) => {
            const globalIndex = hero ? idx + 1 : idx
            const num = String(globalIndex + 1).padStart(2, '0')
            const serialBg = item.accent ?? SERIAL_COLORS[globalIndex % SERIAL_COLORS.length]

            return (
              <button
                key={`${item.src}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(globalIndex)}
                aria-label={`查看原图：${item.alt ?? item.caption}`}
                className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-base border-2 border-border bg-secondary-background text-left shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="bg-dot-grid relative p-1.5 sm:p-2">
                  <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[3px] border-2 border-border bg-background">
                    <img
                      src={item.src}
                      alt={item.alt ?? item.caption}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="size-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <span
                    style={{ backgroundColor: serialBg }}
                    className="absolute top-2.5 left-2.5 rounded-[3px] border-2 border-border px-1 py-0.5 font-mono text-[9px] font-heading leading-none text-black"
                  >
                    NO.
                    {num}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-2.5 inline-flex size-6 items-center justify-center rounded-[3px] border-2 border-border bg-secondary-background text-foreground opacity-0 shadow-[2px_2px_0px_0px_var(--border)] transition-opacity duration-200 group-hover:opacity-100"
                  >
                    <Expand className="size-3" />
                  </span>
                </div>

                <div className="mt-auto border-t-2 border-border bg-secondary-background px-2 py-1.5 sm:px-2.5">
                  <p className="truncate text-[11px] font-heading leading-tight text-foreground">
                    {item.caption}
                  </p>
                  {item.meta && (
                    <p className="mt-0.5 truncate font-mono text-[10px] leading-tight text-foreground/60">
                      {item.meta}
                    </p>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      )}

      <Dialog
        open={selectedIndex !== null}
        onOpenChange={(open) => {
          if (!open)
            setSelectedIndex(null)
        }}
      >
        <DialogContent className="max-w-[calc(100%-2rem)] bg-secondary-background p-4 sm:max-w-4xl sm:p-5">
          {selectedItem && (
            <>
              <div className="flex items-center justify-between gap-3 pr-8">
                <DialogTitle className="flex flex-wrap items-center gap-2 font-mono text-sm">
                  {selectedItem.meta && (
                    <Badge className="bg-main text-main-foreground">
                      {selectedItem.meta}
                    </Badge>
                  )}
                  <Badge variant="neutral">
                    {lightboxCounter}
                  </Badge>
                </DialogTitle>
              </div>
              <DialogDescription className="sr-only">
                {selectedItem.alt ?? selectedItem.caption}
              </DialogDescription>

              <div
                onTouchStart={handleLightboxTouchStart}
                onTouchEnd={handleLightboxTouchEnd}
                onTouchCancel={handleLightboxTouchCancel}
                className="touch-pan-y overflow-hidden rounded-base border-2 border-border bg-background p-2"
              >
                <img
                  src={selectedItem.src}
                  alt={selectedItem.alt ?? selectedItem.caption}
                  draggable={false}
                  className="mx-auto max-h-[75vh] w-auto max-w-full rounded-[2px] object-contain"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <Button
                  type="button"
                  size="sm"
                  variant="neutral"
                  disabled={totalCount <= 1}
                  onClick={showPrevLightbox}
                  className="cursor-pointer font-mono"
                >
                  <ChevronLeft />
                  上一张
                </Button>
                <span className="truncate font-mono text-xs text-foreground/75">
                  {selectedItem.caption}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="neutral"
                  disabled={totalCount <= 1}
                  onClick={showNextLightbox}
                  className="cursor-pointer font-mono"
                >
                  下一张
                  <ChevronRight />
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
