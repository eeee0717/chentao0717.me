import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { BlurhashImage } from '@/components/common/BlurhashImage'
import { SiteShell } from '@/components/layout/SiteShell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import type { PhotoItem } from '@/lib/photos'

function getColumnCount(width: number): number {
  if (width >= 1024)
    return 4
  if (width >= 768)
    return 3
  if (width >= 640)
    return 2
  return 1
}

function useColumnCount(): number {
  const [colCount, setColCount] = useState(4)

  useEffect(() => {
    const update = () => setColCount(getColumnCount(window.innerWidth))
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return colCount
}

export function PhotosGallery({ photos }: { photos: PhotoItem[] }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] : undefined
  const colCount = useColumnCount()

  const columns = useMemo(() => {
    const cols: Array<Array<{ photo: PhotoItem, index: number }>> = Array.from(
      { length: colCount },
      () => [],
    )
    const heights = Array.from({ length: colCount }, () => 0)

    photos.forEach((photo, index) => {
      let shortestCol = 0
      for (let c = 1; c < colCount; c++) {
        if (heights[c] < heights[shortestCol])
          shortestCol = c
      }
      cols[shortestCol].push({ photo, index })
      heights[shortestCol] += photo.ratio + 0.22
    })

    return cols
  }, [photos, colCount])

  useEffect(() => {
    if (selectedIndex === null || photos.length === 0)
      return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setSelectedIndex(prev => (prev === null ? null : (prev - 1 + photos.length) % photos.length))
      }
      else if (event.key === 'ArrowRight') {
        event.preventDefault()
        setSelectedIndex(prev => (prev === null ? null : (prev + 1) % photos.length))
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedIndex, photos.length])

  function showPrev() {
    if (photos.length === 0)
      return
    setSelectedIndex(prev => (prev === null ? null : (prev - 1 + photos.length) % photos.length))
  }

  function showNext() {
    if (photos.length === 0)
      return
    setSelectedIndex(prev => (prev === null ? null : (prev + 1) % photos.length))
  }

  const counterLabel = selectedIndex !== null
    ? `${String(selectedIndex + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`
    : ''

  return (
    <SiteShell currentPath="/photos">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge className="bg-main font-mono text-main-foreground">
              共
              {' '}
              {photos.length}
              {' '}
              张
            </Badge>
          </div>
          <h1 className="text-4xl font-heading tracking-tight sm:text-5xl">
            摄影
          </h1>
          <p className="mt-1.5 text-sm opacity-75">
            记录沿途走过的光影与瞬间。
          </p>
        </div>

        <div
          className="grid items-start gap-4"
          style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
        >
          {columns.map((column, colIdx) => (
            <div key={`col-${colCount}-${colIdx}`} className="flex flex-col gap-4">
              {column.map(({ photo, index }) => {
                const altText = photo.dateStr ? `拍摄于 ${photo.dateStr}` : photo.id
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    aria-label={photo.dateStr ? `查看拍摄于 ${photo.dateStr} 的照片` : `查看照片 ${photo.id}`}
                    className="group relative block w-full cursor-pointer overflow-hidden rounded-base border-2 border-border bg-secondary-background text-left shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div
                      className="relative w-full overflow-hidden bg-background bg-cover bg-center"
                      style={{
                        aspectRatio: String(1 / photo.ratio),
                        ...(photo.placeholderBg ? { backgroundImage: photo.placeholderBg } : {}),
                      }}
                    >
                      <BlurhashImage
                        src={photo.src}
                        alt={altText}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t-2 border-border bg-secondary-background px-3 py-2 font-mono text-xs">
                      <span className="truncate font-heading opacity-85">
                        {photo.dateStr ?? photo.id}
                      </span>
                      <span className="shrink-0 text-[11px] opacity-55">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      <Dialog
        open={selectedIndex !== null}
        onOpenChange={(open) => {
          if (!open)
            setSelectedIndex(null)
        }}
      >
        <DialogContent className="max-w-[calc(100%-2rem)] bg-secondary-background p-4 sm:max-w-4xl sm:p-5">
          {selectedPhoto && (
            <>
              <div className="flex items-center justify-between gap-3 pr-8">
                <DialogTitle className="flex flex-wrap items-center gap-2 font-mono text-sm">
                  {selectedPhoto.dateStr && (
                    <Badge className="bg-main text-main-foreground">
                      {selectedPhoto.dateStr}
                    </Badge>
                  )}
                  <Badge variant="neutral">
                    {counterLabel}
                  </Badge>
                </DialogTitle>
              </div>
              <DialogDescription className="sr-only">
                {selectedPhoto.dateStr ? `拍摄于 ${selectedPhoto.dateStr}` : selectedPhoto.id}
              </DialogDescription>

              <div className="overflow-hidden rounded-base border-2 border-border bg-background p-2">
                <img
                  src={selectedPhoto.src}
                  alt={selectedPhoto.dateStr ? `拍摄于 ${selectedPhoto.dateStr}` : selectedPhoto.id}
                  className="mx-auto max-h-[72vh] w-auto max-w-full rounded-[2px] object-contain"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <Button
                  size="sm"
                  variant="neutral"
                  onClick={showPrev}
                  className="font-mono"
                >
                  <ChevronLeft />
                  上一张
                </Button>
                <span className="truncate font-mono text-xs opacity-65">
                  {selectedPhoto.id}
                </span>
                <Button
                  size="sm"
                  variant="neutral"
                  onClick={showNext}
                  className="font-mono"
                >
                  下一张
                  <ChevronRight />
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </SiteShell>
  )
}
