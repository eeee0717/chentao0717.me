import { ImageOff, Layers, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ChristmasTreeOverlay } from './ChristmasTreeOverlay'
import type { PigBroochVariant } from '@/components/common/BroochBadge'
import { BroochBadge } from '@/components/common/BroochBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export interface PhotoBroochProps {
  variant?: PigBroochVariant
  placement?: 'inline' | 'card-top-right'
  size?: number
  mobileSize?: number
  src: string
  alt?: string
  title?: string
  date?: string
  caption?: string
  tooltip?: string
  overlay?: 'christmas-tree'
  className?: string
}

/**
 * Miniature brooch trigger that opens a Neobrutalism photo Lightbox on click.
 * Supports inline placement at the end of a paragraph or pinned to the upper-right
 * edge of the article card (`placement="card-top-right"`).
 */
export function PhotoBrooch({
  variant = 'scholar',
  placement = 'inline',
  size,
  mobileSize,
  src,
  alt,
  title,
  date,
  caption,
  tooltip,
  overlay,
  className,
}: PhotoBroochProps) {
  const [open, setOpen] = useState(false)
  const [imgError, setImgError] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [overlayVisible, setOverlayVisible] = useState(true)
  const [replayKey, setReplayKey] = useState(0)

  useEffect(() => {
    const mq = window.matchMedia?.('(max-width: 639px)')
    if (!mq)
      return

    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener?.('change', update)
    return () => mq.removeEventListener?.('change', update)
  }, [])

  const isCardCorner = placement === 'card-top-right'
  const desktopSize = size ?? (isCardCorner ? 68 : 44)
  const resolvedSize = isMobile
    ? (mobileSize ?? (isCardCorner ? 56 : desktopSize))
    : desktopSize

  const resolvedTitle = title ?? alt ?? '彩蛋照片'
  const ariaLabel = tooltip ?? `查看照片：${resolvedTitle}`
  const resolvedTooltip = tooltip ?? `点击查看：${resolvedTitle}`

  const brooch = (
    <BroochBadge
      variant={variant}
      size={resolvedSize}
      flippable={false}
      onClick={() => {
        setImgError(false)
        setOverlayVisible(true)
        setReplayKey(k => k + 1)
        setOpen(true)
      }}
      ariaLabel={ariaLabel}
      tooltip={resolvedTooltip}
    />
  )

  return (
    <>
      {isCardCorner
        ? (
          <span
            className={cn(
              'not-prose absolute -top-4 -right-3 z-10 inline-flex leading-none sm:-top-5 sm:-right-5',
              className,
            )}
          >
            {brooch}
          </span>
          )
        : (
          <span
            className={cn('not-prose relative ml-2 inline-block align-middle leading-none', className)}
            style={{ width: resolvedSize, height: '1em' }}
          >
            <span className="absolute top-1/2 left-0 -translate-y-[32%]">
              {brooch}
            </span>
          </span>
          )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] bg-secondary-background p-4 sm:max-w-3xl sm:p-5">
          <div className="flex items-center justify-between gap-3 pr-8">
            <DialogTitle className="flex flex-wrap items-center gap-2 font-mono text-sm">
              {date && (
                <Badge className="bg-main text-main-foreground">
                  {date}
                </Badge>
              )}
              <Badge variant="neutral">
                {resolvedTitle}
              </Badge>
            </DialogTitle>
          </div>
          <DialogDescription className="sr-only">
            {caption ?? resolvedTitle}
          </DialogDescription>

          <div className="flex justify-center overflow-hidden rounded-base border-2 border-border bg-background p-2">
            {imgError
              ? (
                <div className="flex min-h-[220px] flex-col items-center justify-center gap-2.5 px-4 py-10 text-center text-foreground/65">
                  <ImageOff className="size-8 opacity-60" />
                  <p className="text-sm font-heading text-foreground/85">
                    暂未找到照片
                  </p>
                  <p className="font-mono text-xs">
                    请将照片放到
                    {' '}
                    <code className="rounded-xs border border-border bg-secondary-background px-1.5 py-0.5 text-foreground">
                      public
                      {src}
                    </code>
                  </p>
                </div>
                )
              : (
                <div className="relative mx-auto inline-flex max-w-full overflow-hidden rounded-[2px]">
                  <img
                    src={src}
                    alt={alt ?? resolvedTitle}
                    onError={() => setImgError(true)}
                    className="block max-h-[72vh] w-auto max-w-full object-contain"
                  />
                  {overlay === 'christmas-tree' && overlayVisible && (
                    <ChristmasTreeOverlay key={replayKey} />
                  )}
                </div>
                )}
          </div>

          {overlay === 'christmas-tree' && !imgError && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                variant="neutral"
                size="xs"
                onClick={() => {
                  setOverlayVisible(true)
                  setReplayKey(k => k + 1)
                }}
                className="cursor-pointer font-mono"
              >
                <RotateCcw className="size-3.5" />
                重绘
              </Button>
              <Button
                type="button"
                variant="neutral"
                size="xs"
                onClick={() => setOverlayVisible(v => !v)}
                className="cursor-pointer font-mono"
              >
                <Layers className="size-3.5" />
                {overlayVisible ? '隐藏涂鸦' : '显示涂鸦'}
              </Button>
            </div>
          )}

          {caption && (
            <p className="text-center font-mono text-xs text-foreground/75">
              {caption}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
