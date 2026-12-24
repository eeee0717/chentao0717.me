import { Expand } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export interface PhotoFrameProps {
  src: string
  alt?: string
  title?: string
  badge?: string
  caption?: string
  date?: string
  accent?: string
  className?: string
}

/**
 * Single-photo Neobrutalism frame without horizontal scrolling chrome,
 * supporting click-to-zoom into a full-size Lightbox dialog.
 */
export function PhotoFrame({
  src,
  alt,
  title,
  badge,
  caption,
  date,
  accent = '#00DC82',
  className,
}: PhotoFrameProps) {
  const [open, setOpen] = useState(false)

  const altText = alt ?? caption ?? title ?? '照片'
  const captionText = caption ?? ''
  const pillLabel = badge ?? title ?? 'PHOTO'
  const showTitleText = Boolean(badge && title)

  return (
    <figure
      className={cn(
        'not-prose my-7 overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-border bg-background/70 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            style={{ backgroundColor: accent }}
            className="shrink-0 rounded-[3px] border-2 border-border px-1.5 py-0.5 font-mono text-[10px] font-heading leading-none text-black"
          >
            {pillLabel}
          </span>
          {showTitleText && (
            <span className="truncate text-xs font-heading text-foreground">
              {title}
            </span>
          )}
        </div>
        {date && (
          <span className="shrink-0 font-mono text-[11px] text-foreground/65">
            {date}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`查看大图：${altText}`}
        className="bg-dot-grid group relative block w-full cursor-pointer p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-3"
      >
        <div className="relative overflow-hidden rounded-[3px] border-2 border-border bg-background">
          <img
            src={src}
            alt={altText}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="block h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
          />
          <span
            aria-hidden="true"
            className="absolute top-2.5 right-2.5 inline-flex size-7 items-center justify-center rounded-[3px] border-2 border-border bg-secondary-background text-foreground opacity-0 shadow-[2px_2px_0px_0px_var(--border)] transition-opacity duration-200 group-hover:opacity-100"
          >
            <Expand className="size-3.5" />
          </span>
        </div>
      </button>

      {captionText && (
        <figcaption className="flex items-center justify-between gap-2 border-t-2 border-border bg-secondary-background px-3 py-2">
          <span className="truncate text-xs font-heading text-foreground/90">
            {captionText}
          </span>
          <span className="shrink-0 font-mono text-[10px] text-foreground/55">
            点击查看大图
          </span>
        </figcaption>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] bg-secondary-background p-4 sm:max-w-4xl sm:p-5">
          <div className="flex items-center justify-between gap-3 pr-8">
            <DialogTitle className="flex flex-wrap items-center gap-2 font-mono text-sm">
              {date && (
                <Badge className="bg-main text-main-foreground">
                  {date}
                </Badge>
              )}
              {title && (
                <Badge variant="neutral">
                  {title}
                </Badge>
              )}
              {!date && !title && (
                <Badge variant="neutral">
                  PHOTO
                </Badge>
              )}
            </DialogTitle>
          </div>
          <DialogDescription className="sr-only">
            {altText}
          </DialogDescription>

          <div className="overflow-hidden rounded-base border-2 border-border bg-background p-2">
            <img
              src={src}
              alt={altText}
              draggable={false}
              className="mx-auto max-h-[78vh] w-auto max-w-full rounded-[2px] object-contain"
            />
          </div>

          {captionText && (
            <p className="text-center font-mono text-xs text-foreground/75">
              {captionText}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </figure>
  )
}
