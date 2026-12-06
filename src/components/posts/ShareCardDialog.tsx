import { toPng } from 'html-to-image'
import { Check, Copy, Download, Share2 } from 'lucide-react'
import QRCode from 'qrcode'
import { useEffect, useRef, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import type { PostSummary } from '@/lib/post-types'
import { formatPostDate } from '@/lib/post-types'

const SITE_ORIGIN = 'https://chentao0717.cn'

export function ShareCardDialog({ post }: { post: PostSummary }) {
  const [open, setOpen] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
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
      width: 160,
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
        pixelRatio: 2,
        cacheBust: true,
      })
      const link = document.createElement('a')
      link.download = `${post.postId}-share.png`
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
        <DialogContent className="max-w-[calc(100%-2rem)] bg-secondary-background p-5 sm:max-w-xl sm:p-6">
          <DialogTitle className="font-mono text-sm">
            SHARE CARD //
            {' '}
            {post.postId}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Share card preview for
            {' '}
            {post.title}
          </DialogDescription>

          <div
            ref={cardRef}
            className="rounded-base border-2 border-border bg-secondary-background p-5 shadow-shadow"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/avatar.png"
                  alt="槑囿脑袋"
                  width={48}
                  height={48}
                  className="size-12 shrink-0 rounded-base border-2 border-border bg-background object-cover"
                />
                <div>
                  <p className="text-base font-heading">槑囿脑袋</p>
                  <p className="font-mono text-xs opacity-65">chentao0717.cn</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                <Badge className="bg-main text-main-foreground">
                  {formatPostDate(post.dateStr)}
                </Badge>
                {post.duration && (
                  <Badge variant="neutral">
                    {post.duration}
                  </Badge>
                )}
              </div>
            </div>

            <div className="my-5 space-y-2.5">
              <h3 className="text-xl leading-snug font-heading sm:text-2xl">
                {post.title}
              </h3>
              {post.summary && (
                <p className="line-clamp-3 text-sm leading-relaxed opacity-80">
                  {post.summary}
                </p>
              )}
            </div>

            <div className="flex items-end justify-between gap-4 border-t-2 border-border pt-3.5">
              <div className="space-y-1 font-mono text-xs">
                <p className="font-heading opacity-85">Powered by Astro &amp; React</p>
                <p className="opacity-65">扫码阅读原文</p>
              </div>
              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${shareUrl}`}
                  width={80}
                  height={80}
                  className="size-20 shrink-0 rounded-base border-2 border-border bg-white p-1"
                />
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5">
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
        </DialogContent>
      </Dialog>
    </>
  )
}
