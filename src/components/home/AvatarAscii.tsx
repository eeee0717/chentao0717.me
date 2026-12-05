import { useEffect, useRef, useState } from 'react'
import { createAvatarScene } from '@/logics/avatar-scene'
import { cn } from '@/lib/utils'

interface AvatarAsciiProps {
  className?: string
  masked?: boolean
}

export function AvatarAscii({ className, masked = true }: AvatarAsciiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas)
      return

    let disposed = false
    let scene: ReturnType<typeof createAvatarScene> | undefined

    try {
      scene = createAvatarScene(canvas, {
        onReady: () => {
          if (!disposed)
            setStatus('ready')
        },
        onError: () => {
          if (!disposed)
            setStatus('fallback')
        },
      })
    }
    catch {
      if (!disposed)
        setStatus('fallback')
    }

    return () => {
      disposed = true
      scene?.destroy()
    }
  }, [])

  return (
    <figure className={cn('m-0 w-full min-w-0', className)}>
      <div
        className="relative aspect-square w-full overflow-hidden"
        style={
          masked
            ? {
                maskImage: 'radial-gradient(ellipse 85% 85% at 50% 50%, #000 46%, transparent 88%)',
                WebkitMaskImage: 'radial-gradient(ellipse 85% 85% at 50% 50%, #000 46%, transparent 88%)',
              }
            : undefined
        }
      >
        <img
          src="/avatar.png"
          alt="槑囿脑袋的头像：白发兽耳、紫色眼睛，穿着灰色连帽衫，在笔记本电脑前敲键盘"
          width={512}
          height={512}
          fetchPriority="high"
          className={cn(
            'block h-full w-full object-contain transition-opacity duration-300',
            status === 'ready' ? 'opacity-0' : 'opacity-100',
          )}
        />
        <canvas
          ref={canvasRef}
          aria-hidden={status !== 'ready'}
          role="img"
          aria-label="槑囿脑袋的头像动画：人物交替敲键盘，偶尔眨眼，伴随轻微呼吸"
          className={cn(
            'absolute inset-0 block h-full w-full touch-pan-y object-contain transition-opacity duration-300',
            status === 'ready' ? 'opacity-100' : 'opacity-0',
          )}
        />
      </div>
    </figure>
  )
}
