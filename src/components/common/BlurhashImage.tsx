import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface BlurhashImageProps {
  src: string
  alt: string
  className?: string
  loading?: 'lazy' | 'eager'
  decoding?: 'async' | 'auto' | 'sync'
}

export function BlurhashImage({
  src,
  alt,
  className,
  loading = 'lazy',
  decoding = 'async',
}: BlurhashImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const img = imgRef.current
    if (img?.complete && img.naturalWidth > 0)
      setLoaded(true)
  }, [src])

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      className={cn(
        'h-full w-full object-cover transition-opacity duration-500 ease-out',
        loaded ? 'opacity-100' : 'opacity-0',
        className,
      )}
    />
  )
}
