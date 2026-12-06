import { toPng } from 'html-to-image'
import { Check, Copy, Download, Share2 } from 'lucide-react'
import QRCode from 'qrcode'
import { useEffect, useRef, useState } from 'react'
import { SocialCard } from '@/components/posts/SocialCard'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import type { PostSummary } from '@/lib/post-types'
import type {
  SocialCardMode,
  SocialCardTemplateId,
  SocialCardThemeId,
} from '@/lib/social-card-theme'
import {
  SOCIAL_CARD_HEIGHT,
  SOCIAL_CARD_TEMPLATES,
  SOCIAL_CARD_THEME_LIST,
  SOCIAL_CARD_WIDTH,
} from '@/lib/social-card-theme'
import { cn } from '@/lib/utils'

const SITE_ORIGIN = 'https://chentao0717.cn'

export function ShareCardDialog({ post }: { post: PostSummary }) {
  const [open, setOpen] = useState(false)
  const [template, setTemplate] = useState<SocialCardTemplateId>('ticket')
  const [theme, setTheme] = useState<SocialCardThemeId>('electric')
  const [mode, setMode] = useState<SocialCardMode>('share')
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const [previewNode, setPreviewNode] = useState<HTMLDivElement | null>(null)
  const [previewWidth, setPreviewWidth] = useState(640)

  const cardRef = useRef<HTMLDivElement | null>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const shareUrl = `${SITE_ORIGIN}/posts/${post.postId}`

  useEffect(() => {
    if (!open)
      return

    let cancelled = false
    QRCode.toDataURL(shareUrl, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 240,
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
  }, [previewNode])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current)
        clearTimeout(copyTimerRef.current)
    }
  }, [])

  async function handleSavePng() {
    if (!cardRef.current || saving)
      return

    setSaving(true)
    try {
      const dataUrl = await toPng(cardRef.current, {
        width: SOCIAL_CARD_WIDTH,
        height: SOCIAL_CARD_HEIGHT,
        pixelRatio: 2,
        cacheBust: true,
        style: {
          transform: 'none',
          margin: '0',
        },
      })
      const link = document.createElement('a')
      link.download = `${post.postId}-${template}-${mode}-${theme}.png`
      link.href = dataUrl
      link.click()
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

  const scale = previewWidth / SOCIAL_CARD_WIDTH

  return (
    <>
      <Button
        size="xs"
        variant="neutral"
        onClick={() => setOpen(true)}
        className="font-mono"
      >
        <Share2 />
        Share
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] bg-secondary-background p-4 sm:max-w-3xl sm:p-5">
          <DialogTitle className="font-mono text-sm">
            SHARE POSTER // #
            {post.postId}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Social share poster and Open Graph preview for
            {' '}
            {post.title}
          </DialogDescription>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Poster layout template">
              {SOCIAL_CARD_TEMPLATES.map((item) => {
                const active = template === item.id
                return (
                  <Button
                    key={item.id}
                    size="xs"
                    variant={active ? 'default' : 'neutral'}
                    onClick={() => setTemplate(item.id)}
                    aria-pressed={active}
                    className={cn(
                      'font-mono',
                      !active && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                    )}
                  >
                    {item.label}
                  </Button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Poster theme">
                {SOCIAL_CARD_THEME_LIST.map((item) => {
                  const active = theme === item.id
                  return (
                    <Button
                      key={item.id}
                      size="xs"
                      variant={active ? 'default' : 'neutral'}
                      onClick={() => setTheme(item.id)}
                      aria-pressed={active}
                      className={cn(
                        'font-mono',
                        !active && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                      )}
                    >
                      <span
                        className="size-3 rounded-full border-2 border-border"
                        style={{ backgroundColor: item.swatch }}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </Button>
                  )
                })}
              </div>

              <div className="flex items-center gap-1.5" role="group" aria-label="Poster mode">
                {(
                  [
                    { id: 'share', label: 'Share Card' },
                    { id: 'og', label: 'OG Preview' },
                  ] as const
                ).map((item) => {
                  const active = mode === item.id
                  return (
                    <Button
                      key={item.id}
                      size="xs"
                      variant={active ? 'default' : 'neutral'}
                      onClick={() => setMode(item.id)}
                      aria-pressed={active}
                      className={cn(
                        'font-mono',
                        !active && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                      )}
                    >
                      {item.label}
                    </Button>
                  )
                })}
              </div>
            </div>
          </div>

          <div
            ref={setPreviewNode}
            className="relative w-full overflow-hidden rounded-base border-2 border-border bg-background shadow-shadow"
            style={{ aspectRatio: '1200 / 630' }}
          >
            <div
              className="origin-top-left"
              style={{
                width: SOCIAL_CARD_WIDTH,
                height: SOCIAL_CARD_HEIGHT,
                transform: `scale(${scale})`,
              }}
            >
              <SocialCard
                cardRef={cardRef}
                post={post}
                template={template}
                theme={theme}
                mode={mode}
                qrDataUrl={qrDataUrl}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs opacity-65">
              1200×630 · 2x PNG
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                size="sm"
                variant="neutral"
                onClick={handleCopyLink}
                className="font-mono"
              >
                {copied ? <Check /> : <Copy />}
                {copied ? 'Copied!' : 'Copy Link'}
              </Button>
              <Button
                size="sm"
                onClick={handleSavePng}
                disabled={saving}
                className="font-mono"
              >
                <Download />
                {saving ? 'Saving...' : 'Save PNG'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
