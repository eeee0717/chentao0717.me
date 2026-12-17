import { toPng } from 'html-to-image'
import {
  ArrowDownWideNarrow,
  Check,
  Clock,
  Copy,
  Download,
  RectangleHorizontal,
  RectangleVertical,
  Share2,
} from 'lucide-react'
import QRCode from 'qrcode'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PosterOrientation } from '@/components/collections/AnnualCollectionPoster'
import {
  AnnualCollectionPoster,
  COLLECTION_POSTER_LANDSCAPE_WIDTH,
  COLLECTION_POSTER_WIDTH,
} from '@/components/collections/AnnualCollectionPoster'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import type { CollectionEntry } from '@/lib/collections'
import { SOCIAL_CARD_THEME } from '@/lib/social-card-theme'
import { cn } from '@/lib/utils'

const SITE_ORIGIN = 'https://chentao0717.cn'

type PosterScope = 'all' | 'completed'
type PosterSort = 'latest' | 'rating'

function getDefaultOrientation(): PosterOrientation {
  if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches)
    return 'landscape'
  return 'portrait'
}

async function waitForPosterImages(root: HTMLElement): Promise<void> {
  const images = [...root.querySelectorAll('img')]
  await Promise.all(images.map(async (img) => {
    if (!img.complete) {
      await new Promise<void>((resolve) => {
        const done = () => {
          img.removeEventListener('load', done)
          img.removeEventListener('error', done)
          resolve()
        }
        img.addEventListener('load', done, { once: true })
        img.addEventListener('error', done, { once: true })
      })
    }
    if (img.naturalWidth > 0 && typeof img.decode === 'function')
      await img.decode().catch(() => {})
  }))
}

export function CollectionShareDialog({
  year,
  items,
}: {
  year: string
  items: CollectionEntry[]
}) {
  const [open, setOpen] = useState(false)
  const [orientation, setOrientation] = useState<PosterOrientation>('portrait')
  const [scope, setScope] = useState<PosterScope>('all')
  const [sortBy, setSortBy] = useState<PosterSort>('latest')
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const [exportError, setExportError] = useState('')
  const [previewNode, setPreviewNode] = useState<HTMLDivElement | null>(null)
  const [previewWidth, setPreviewWidth] = useState(560)
  const [posterNode, setPosterNode] = useState<HTMLDivElement | null>(null)
  const [posterHeight, setPosterHeight] = useState(1400)

  const posterRef = useRef<HTMLDivElement | null>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const handlePosterRef = useCallback((node: HTMLDivElement | null) => {
    posterRef.current = node
    setPosterNode(node)
  }, [])

  const shareUrl = `${SITE_ORIGIN}/collections#year-${year}`
  const posterWidth = orientation === 'landscape'
    ? COLLECTION_POSTER_LANDSCAPE_WIDTH
    : COLLECTION_POSTER_WIDTH

  const completedCount = useMemo(
    () => items.filter(item => item.status === 'completed').length,
    [items],
  )
  const showScopeSwitcher = completedCount > 0 && completedCount < items.length

  const posterItems = useMemo(() => {
    const filtered = scope === 'completed'
      ? items.filter(item => item.status === 'completed')
      : items

    if (sortBy === 'rating')
      return [...filtered].sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1))

    return filtered
  }, [items, scope, sortBy])

  useEffect(() => {
    if (!open)
      return

    let cancelled = false
    QRCode.toDataURL(shareUrl, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 200,
    })
      .then((url) => {
        if (!cancelled)
          setQrDataUrl(url)
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [open, shareUrl])

  useEffect(() => {
    if (!previewNode)
      return

    const updateWidth = () => {
      const nextWidth = previewNode.clientWidth
      if (nextWidth > 0)
        setPreviewWidth(nextWidth)
    }

    updateWidth()
    const observer = new ResizeObserver(updateWidth)
    observer.observe(previewNode)
    return () => observer.disconnect()
  }, [previewNode, orientation])

  useEffect(() => {
    if (!posterNode)
      return

    const updateHeight = () => {
      const nextHeight = posterNode.offsetHeight
      if (nextHeight > 0)
        setPosterHeight(nextHeight)
    }

    updateHeight()
    const observer = new ResizeObserver(updateHeight)
    observer.observe(posterNode)
    return () => observer.disconnect()
  }, [posterNode, posterItems.length, orientation])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current)
        clearTimeout(copyTimerRef.current)
    }
  }, [])

  async function handleSavePng() {
    if (!posterRef.current || saving)
      return

    setSaving(true)
    setExportError('')
    try {
      await document.fonts?.ready
      await waitForPosterImages(posterRef.current)
      const exportHeight = posterRef.current.offsetHeight
      const dataUrl = await toPng(posterRef.current, {
        width: posterWidth,
        height: exportHeight,
        pixelRatio: 2,
        cacheBust: false,
        backgroundColor: SOCIAL_CARD_THEME.canvasBg,
        style: {
          transform: 'none',
          margin: '0',
        },
      })
      const link = document.createElement('a')
      link.download = `${year}-collections-poster.png`
      link.href = dataUrl
      link.click()
    }
    catch {
      setExportError('海报生成失败，请稍后重试')
    }
    finally {
      setSaving(false)
    }
  }

  function handleCopyLink() {
    navigator.clipboard?.writeText(shareUrl).catch(() => {})
    setCopied(true)
    if (copyTimerRef.current)
      clearTimeout(copyTimerRef.current)
    copyTimerRef.current = setTimeout(() => {
      setCopied(false)
    }, 1500)
  }

  const scale = previewWidth / posterWidth

  return (
    <>
      <Button
        size="xs"
        variant="neutral"
        onClick={() => {
          setOrientation(getDefaultOrientation())
          setOpen(true)
        }}
        aria-label={`分享 ${year} 年度收藏海报`}
        className="shrink-0 font-mono"
      >
        <Share2 />
        分享
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className={cn(
            'flex max-h-[90vh] max-w-[calc(100%-2rem)] flex-col bg-secondary-background p-4 sm:p-6',
            orientation === 'landscape' ? 'sm:max-w-4xl lg:max-w-5xl' : 'sm:max-w-2xl',
          )}
        >
          <DialogTitle className="font-mono text-sm">
            {`${year} 年度收藏海报`}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {`${year} 年度收藏分享海报预览与导出`}
          </DialogDescription>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {showScopeSwitcher
              ? (
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="海报收录范围">
                  <Button
                    size="xs"
                    variant={scope === 'all' ? 'default' : 'neutral'}
                    onClick={() => setScope('all')}
                    aria-pressed={scope === 'all'}
                    className={cn(
                      'font-mono',
                      scope !== 'all' && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                    )}
                  >
                    {`全部 (${items.length})`}
                  </Button>
                  <Button
                    size="xs"
                    variant={scope === 'completed' ? 'default' : 'neutral'}
                    onClick={() => setScope('completed')}
                    aria-pressed={scope === 'completed'}
                    className={cn(
                      'font-mono',
                      scope !== 'completed' && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                    )}
                  >
                    {`仅已完成 (${completedCount})`}
                  </Button>
                </div>
                )
              : <div />}

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5" role="group" aria-label="海报版式">
                <Button
                  size="xs"
                  variant={orientation === 'landscape' ? 'default' : 'neutral'}
                  onClick={() => setOrientation('landscape')}
                  aria-pressed={orientation === 'landscape'}
                  className={cn(
                    'font-mono',
                    orientation !== 'landscape' && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                  )}
                >
                  <RectangleHorizontal />
                  横版
                </Button>
                <Button
                  size="xs"
                  variant={orientation === 'portrait' ? 'default' : 'neutral'}
                  onClick={() => setOrientation('portrait')}
                  aria-pressed={orientation === 'portrait'}
                  className={cn(
                    'font-mono',
                    orientation !== 'portrait' && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                  )}
                >
                  <RectangleVertical />
                  竖版
                </Button>
              </div>

              <div className="flex items-center gap-1.5" role="group" aria-label="海报排序方式">
                <Button
                  size="xs"
                  variant={sortBy === 'latest' ? 'default' : 'neutral'}
                  onClick={() => setSortBy('latest')}
                  aria-pressed={sortBy === 'latest'}
                  className={cn(
                    'font-mono',
                    sortBy !== 'latest' && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                  )}
                >
                  <Clock />
                  时间
                </Button>
                <Button
                  size="xs"
                  variant={sortBy === 'rating' ? 'default' : 'neutral'}
                  onClick={() => setSortBy('rating')}
                  aria-pressed={sortBy === 'rating'}
                  className={cn(
                    'font-mono',
                    sortBy !== 'rating' && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                  )}
                >
                  <ArrowDownWideNarrow />
                  评分 ↓
                </Button>
              </div>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto rounded-base border-2 border-border bg-background p-3 shadow-shadow">
            <div ref={setPreviewNode} className="w-full">
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: Math.ceil(posterHeight * scale),
                  overflow: 'hidden',
                }}
              >
                <div
                  className="origin-top-left"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: posterWidth,
                    transform: `scale(${scale})`,
                  }}
                >
                  {open && (
                    <AnnualCollectionPoster
                      posterRef={handlePosterRef}
                      year={year}
                      items={posterItems}
                      allItemsCount={items.length}
                      orientation={orientation}
                      qrDataUrl={qrDataUrl}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          {exportError && (
            <p className="font-mono text-xs text-red-500" role="alert">
              {exportError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs opacity-65">
              {`${posterWidth}×${Math.round(posterHeight)} · 2x PNG`}
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                size="sm"
                variant="neutral"
                onClick={handleCopyLink}
                className="font-mono"
              >
                {copied ? <Check /> : <Copy />}
                {copied ? '已复制' : '复制链接'}
              </Button>
              <Button
                size="sm"
                onClick={handleSavePng}
                disabled={saving}
                className="font-mono"
              >
                <Download />
                {saving ? '生成中...' : '保存图片'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
