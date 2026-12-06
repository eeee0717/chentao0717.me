import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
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

export function PhotosGallery({ photos }: { photos: PhotoItem[] }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] : undefined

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
              GALLERY //
              {' '}
              {photos.length}
              {' '}
              PHOTOS
            </Badge>
          </div>
          <h1 className="text-4xl font-heading tracking-tight sm:text-5xl">
            Photos
          </h1>
          <p className="mt-1.5 text-sm opacity-75">
            Moments captured along the way.
          </p>
        </div>

        <div className="columns-1 gap-4 sm:columns-2 md:columns-3 lg:columns-4">
          {photos.map((photo, index) => {
            const altText = photo.dateStr ? `Photo taken on ${photo.dateStr}` : photo.id
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={photo.dateStr ? `View photo from ${photo.dateStr}` : `View photo ${photo.id}`}
                className="group relative mb-4 block w-full cursor-pointer break-inside-avoid overflow-hidden rounded-base border-2 border-border bg-secondary-background text-left shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div
                  className="relative w-full overflow-hidden bg-background bg-cover bg-center"
                  style={{
                    aspectRatio: String(1 / photo.ratio),
                    ...(photo.placeholderBg ? { backgroundImage: photo.placeholderBg } : {}),
                  }}
                >
                  <img
                    src={photo.src}
                    alt={altText}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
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
                {selectedPhoto.dateStr ? `Photo taken on ${selectedPhoto.dateStr}` : selectedPhoto.id}
              </DialogDescription>

              <div className="overflow-hidden rounded-base border-2 border-border bg-background p-2">
                <img
                  src={selectedPhoto.src}
                  alt={selectedPhoto.dateStr ? `Photo taken on ${selectedPhoto.dateStr}` : selectedPhoto.id}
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
                  Prev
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
                  Next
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
