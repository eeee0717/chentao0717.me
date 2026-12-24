import type { PointerEvent, TouchEvent } from 'react'
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export interface GalleryItem {
  src: string
  alt?: string
  caption?: string
  date?: string
}

export interface HorizontalGalleryProps {
  items: GalleryItem[]
  title?: string
  badge?: string
  aspect?: '4/3' | '3/2' | '16/9' | '1/1' | '3/4'
  cardSize?: 'sm' | 'md' | 'lg'
  className?: string
}

const ASPECT_CLASSES: Record<NonNullable<HorizontalGalleryProps['aspect']>, string> = {
  '4/3': 'aspect-[4/3]',
  '3/2': 'aspect-[3/2]',
  '16/9': 'aspect-video',
  '1/1': 'aspect-square',
  '3/4': 'aspect-[3/4]',
}

const CARD_WIDTH_CLASSES: Record<NonNullable<HorizontalGalleryProps['cardSize']>, string> = {
  sm: 'w-[210px] sm:w-[236px]',
  md: 'w-[260px] sm:w-[300px]',
  lg: 'w-[310px] sm:w-[380px]',
}

const SERIAL_COLORS = ['#00DC82', '#FACC00', '#FF5E7E', '#5294FF'] as const

const DRAG_THRESHOLD_PX = 6

export function HorizontalGallery({
  items,
  title,
  badge,
  aspect = '4/3',
  cardSize = 'md',
  className,
}: HorizontalGalleryProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startScrollLeft: 0,
    pointerId: -1,
  })
  const suppressClickRef = useRef(false)
  const lightboxTouchRef = useRef<{ x: number, y: number } | null>(null)

  const [isDragging, setIsDragging] = useState(false)
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(items.length > 1)
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

  const selectedItem = selectedIndex !== null ? items[selectedIndex] : undefined
  const totalCount = items.length

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current
    if (!el)
      return

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    const current = el.scrollLeft

    setCanScrollPrev(current > 2)
    setCanScrollNext(maxScroll > 2 && current < maxScroll - 2)

    const firstFrame = el.querySelector<HTMLElement>('[data-gallery-frame]')
    if (firstFrame && totalCount > 0) {
      const step = firstFrame.offsetWidth
      const index = step > 0 ? Math.round(current / step) : 0
      setActiveIndex(Math.min(totalCount - 1, Math.max(0, index)))
    }
  }, [totalCount])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el)
      return

    updateScrollState()
    el.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState, { passive: true })

    return () => {
      el.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [updateScrollState])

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

  function scrollByFrame(direction: -1 | 1) {
    const el = scrollerRef.current
    if (!el)
      return
    const firstFrame = el.querySelector<HTMLElement>('[data-gallery-frame]')
    const step = firstFrame ? firstFrame.offsetWidth : el.clientWidth * 0.8
    el.scrollBy({ left: direction * step, behavior: 'smooth' })
  }

  function scrollToFrame(index: number) {
    const el = scrollerRef.current
    if (!el)
      return
    const firstFrame = el.querySelector<HTMLElement>('[data-gallery-frame]')
    const step = firstFrame ? firstFrame.offsetWidth : el.clientWidth * 0.8
    el.scrollTo({ left: index * step, behavior: 'smooth' })
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0)
      return
    const el = scrollerRef.current
    if (!el)
      return

    dragStateRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startScrollLeft: el.scrollLeft,
      pointerId: event.pointerId,
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragStateRef.current
    if (!drag.active || drag.pointerId !== event.pointerId)
      return
    const el = scrollerRef.current
    if (!el)
      return

    const deltaX = event.clientX - drag.startX
    if (!drag.moved && Math.abs(deltaX) > DRAG_THRESHOLD_PX) {
      drag.moved = true
      setIsDragging(true)
      try {
        el.setPointerCapture(event.pointerId)
      }
      catch {
        // Ignore if pointer capture is unavailable
      }
    }

    if (drag.moved)
      el.scrollLeft = drag.startScrollLeft - deltaX
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragStateRef.current
    if (!drag.active || drag.pointerId !== event.pointerId)
      return

    if (drag.moved) {
      suppressClickRef.current = true
      requestAnimationFrame(() => {
        suppressClickRef.current = false
      })
      try {
        scrollerRef.current?.releasePointerCapture(event.pointerId)
      }
      catch {
        // Ignore if pointer capture was already released
      }
    }

    drag.active = false
    drag.moved = false
    drag.pointerId = -1
    setIsDragging(false)
  }

  function handleFrameClick(index: number) {
    if (suppressClickRef.current)
      return
    setSelectedIndex(index)
  }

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

  if (totalCount === 0)
    return null

  const badgeLabel = badge ?? `${String(totalCount).padStart(2, '0')} 张`
  const headerCounter = `${String(activeIndex + 1).padStart(2, '0')} / ${String(totalCount).padStart(2, '0')}`
  const lightboxCounter = selectedIndex !== null
    ? `${String(selectedIndex + 1).padStart(2, '0')} / ${String(totalCount).padStart(2, '0')}`
    : ''

  return (
    <section className={cn('not-prose my-7 space-y-3', className)}>
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Badge className="shrink-0 bg-main font-mono text-[10px] font-heading text-main-foreground shadow-[2px_2px_0px_0px_var(--border)]">
            {badgeLabel}
          </Badge>
          {title && (
            <h3 className="truncate text-sm font-heading tracking-tight text-foreground sm:text-base">
              {title}
            </h3>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden font-mono text-xs text-foreground/65 sm:inline">
            {headerCounter}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="neutral"
              size="icon-xs"
              disabled={!canScrollPrev}
              onClick={() => scrollByFrame(-1)}
              aria-label="上一张照片"
              className="cursor-pointer"
            >
              <ChevronLeft />
            </Button>
            <Button
              type="button"
              variant="neutral"
              size="icon-xs"
              disabled={!canScrollNext}
              onClick={() => scrollByFrame(1)}
              aria-label="下一张照片"
              className="cursor-pointer"
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      </header>

      <div className="bg-dot-grid overflow-hidden rounded-base border-2 border-border shadow-shadow">
        <div
          ref={scrollerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={endDrag}
          className={cn(
            'overflow-x-auto overscroll-x-contain px-4 py-4 select-none [scrollbar-width:none] sm:px-5 sm:py-5 [&::-webkit-scrollbar]:hidden',
            isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab snap-x snap-mandatory scroll-smooth',
          )}
        >
          <div className="inline-flex items-stretch overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow">
            {items.map((item, index) => {
              const num = String(index + 1).padStart(2, '0')
              const serialBg = SERIAL_COLORS[index % SERIAL_COLORS.length]
              const displayCaption = item.caption ?? item.alt ?? `FRAME ${num}`
              const altText = item.alt ?? item.caption ?? `画廊照片 ${num}`

              return (
                <div
                  key={`${item.src}-${index}`}
                  data-gallery-frame=""
                  className={cn(
                    'flex shrink-0 snap-start flex-col border-r-2 border-dashed border-border last:border-r-0',
                    CARD_WIDTH_CLASSES[cardSize],
                  )}
                >
                  <div className="flex items-center justify-between gap-2 border-b-2 border-border bg-background/70 px-3 py-2">
                    <span
                      style={{ backgroundColor: serialBg }}
                      className="rounded-[3px] border-2 border-border px-1.5 py-0.5 font-mono text-[10px] font-heading leading-none text-black"
                    >
                      NO.
                      {num}
                    </span>
                    <span className="truncate font-mono text-[11px] text-foreground/65">
                      {item.date ?? 'FRAME'}
                    </span>
                  </div>

                  <button
                    type="button"
                    data-gallery-card=""
                    onClick={() => handleFrameClick(index)}
                    aria-label={`查看大图：${altText}`}
                    className={cn(
                      'group p-2.5 text-left transition-colors hover:bg-main/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                      isDragging ? 'cursor-grabbing' : 'cursor-pointer',
                    )}
                  >
                    <div
                      className={cn(
                        'relative w-full overflow-hidden rounded-[3px] border-2 border-border bg-background',
                        ASPECT_CLASSES[aspect],
                      )}
                    >
                      <img
                        src={item.src}
                        alt={altText}
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-[3px] border-2 border-border bg-secondary-background text-foreground opacity-0 shadow-[2px_2px_0px_0px_var(--border)] transition-opacity duration-200 group-hover:opacity-100"
                      >
                        <Expand className="size-3.5" />
                      </span>
                    </div>
                  </button>

                  <div className="mt-auto flex items-center justify-between gap-2 border-t-2 border-border bg-secondary-background px-3 py-2">
                    <span className="truncate text-xs font-heading text-foreground/90">
                      {displayCaption}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-foreground/50">
                      {num}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <footer className="flex items-center justify-between gap-3 px-0.5">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="切换画廊位置">
          {items.map((item, index) => {
            const active = index === activeIndex
            return (
              <button
                key={`dot-${item.src}-${index}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`跳至第 ${index + 1} 张`}
                onClick={() => scrollToFrame(index)}
                className={cn(
                  'h-2.5 cursor-pointer rounded-full border-2 border-border transition-all',
                  active
                    ? 'w-6 bg-main'
                    : 'w-2.5 bg-secondary-background hover:bg-foreground/20',
                )}
              />
            )
          })}
        </div>
        <span className="shrink-0 font-mono text-[11px] text-foreground/60">
          左右滑动 / 拖拽 · 点击查看大图
        </span>
      </footer>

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
                  {selectedItem.date && (
                    <Badge className="bg-main text-main-foreground">
                      {selectedItem.date}
                    </Badge>
                  )}
                  <Badge variant="neutral">
                    {lightboxCounter}
                  </Badge>
                </DialogTitle>
              </div>
              <DialogDescription className="sr-only">
                {selectedItem.alt ?? selectedItem.caption ?? `画廊照片 ${lightboxCounter}`}
              </DialogDescription>

              <div
                onTouchStart={handleLightboxTouchStart}
                onTouchEnd={handleLightboxTouchEnd}
                onTouchCancel={handleLightboxTouchCancel}
                className="touch-pan-y overflow-hidden rounded-base border-2 border-border bg-background p-2"
              >
                <img
                  src={selectedItem.src}
                  alt={selectedItem.alt ?? selectedItem.caption ?? `画廊照片 ${lightboxCounter}`}
                  draggable={false}
                  className="mx-auto max-h-[72vh] w-auto max-w-full rounded-[2px] object-contain"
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
                  {selectedItem.caption ?? selectedItem.alt ?? ''}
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
