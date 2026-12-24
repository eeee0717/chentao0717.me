import type { CSSProperties, PointerEvent } from 'react'
import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import './brooch-badge.css'

export type BroochMetal = 'silver' | 'bronze' | 'gold'

export type PigBroochVariant = 'knight' | 'scholar' | 'king'

export interface BroochPreset {
  variant: PigBroochVariant
  src: string
  alt: string
  label: string
  subtitle: string
  metal: BroochMetal
  title: string
  serial: string
  edition: string
}

export const PIG_BROOCH_PRESETS: Record<PigBroochVariant, BroochPreset> = {
  knight: {
    variant: 'knight',
    src: '/images/brooches/knight.webp',
    alt: '骑士猪水彩插画胸针',
    label: '骑士猪',
    subtitle: '冷古银 · 滴胶包边',
    metal: 'silver',
    title: 'KNIGHT',
    serial: 'NO.001',
    edition: 'ATELIER',
  },
  scholar: {
    variant: 'scholar',
    src: '/images/brooches/scholar.webp',
    alt: '学者猪水彩插画胸针',
    label: '学者猪',
    subtitle: '古铜金 · 滴胶包边',
    metal: 'bronze',
    title: 'SCHOLAR',
    serial: 'NO.002',
    edition: 'ATELIER',
  },
  king: {
    variant: 'king',
    src: '/images/brooches/king.webp',
    alt: '国王猪水彩插画胸针',
    label: '国王猪',
    subtitle: '复古皇金 · 滴胶包边',
    metal: 'gold',
    title: 'KING',
    serial: 'NO.003',
    edition: 'ATELIER',
  },
}

export const PIG_BROOCH_LIST: BroochPreset[] = [
  PIG_BROOCH_PRESETS.knight,
  PIG_BROOCH_PRESETS.scholar,
  PIG_BROOCH_PRESETS.king,
]

const METAL_PIN_STOPS: Record<BroochMetal, { hi: string, mid: string, lo: string }> = {
  silver: { hi: '#ffffff', mid: '#aeb7c4', lo: '#38404b' },
  bronze: { hi: '#fff4dc', mid: '#c49860', lo: '#472f17' },
  gold: { hi: '#fffbe2', mid: '#d8b050', lo: '#5f420f' },
}

const EDGE_LAYERS = [1, 2, 3, 4, 5, 6] as const

interface TiltState {
  tx: number
  ty: number
  tsc: number
  tgx: number
  tgy: number
  tang: number
  tgl: number
  tpx: number
  tpy: number
  cx: number
  cy: number
  csc: number
  cgx: number
  cgy: number
  cang: number
  cgl: number
  cpx: number
  cpy: number
  raf: number | null
}

function createInitialTiltState(): TiltState {
  return {
    tx: 0,
    ty: 0,
    tsc: 1,
    tgx: 32,
    tgy: 22,
    tang: 216,
    tgl: 0.78,
    tpx: 0,
    tpy: 0,
    cx: 0,
    cy: 0,
    csc: 1,
    cgx: 32,
    cgy: 22,
    cang: 216,
    cgl: 0.78,
    cpx: 0,
    cpy: 0,
    raf: null,
  }
}

export interface BroochBadgeProps {
  variant?: PigBroochVariant
  src?: string
  alt?: string
  metal?: BroochMetal
  title?: string
  serial?: string
  edition?: string
  size?: number
  flippable?: boolean
  flipped?: boolean
  defaultFlipped?: boolean
  onFlippedChange?: (flipped: boolean) => void
  onClick?: () => void
  ariaLabel?: string
  tooltip?: string
  className?: string
}

export function BroochBadge({
  variant,
  src,
  alt,
  metal,
  title,
  serial,
  edition,
  size = 196,
  flippable = true,
  flipped: controlledFlipped,
  defaultFlipped = false,
  onFlippedChange,
  onClick,
  ariaLabel,
  tooltip,
  className,
}: BroochBadgeProps) {
  const preset = variant ? PIG_BROOCH_PRESETS[variant] : undefined
  const resolvedSrc = src ?? preset?.src ?? PIG_BROOCH_PRESETS.knight.src
  const resolvedAlt = alt ?? preset?.alt ?? '圆形滴胶胸针'
  const resolvedMetal: BroochMetal = metal ?? preset?.metal ?? 'silver'
  const resolvedTitle = title ?? preset?.title ?? 'BROOCH'
  const resolvedSerial = serial ?? preset?.serial ?? 'NO.001'
  const resolvedEdition = edition ?? preset?.edition ?? 'ATELIER'

  const [internalFlipped, setInternalFlipped] = useState(defaultFlipped)
  const isControlled = controlledFlipped !== undefined
  const isFlipped = isControlled ? controlledFlipped : internalFlipped

  const rawId = useId()
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '')
  const windowGradId = `bb-win-${uid}`
  const pinGradId = `bb-pin-${uid}`
  const grainFilterId = `bb-grain-${uid}`

  const tiltRef = useRef<HTMLDivElement>(null)
  const tiltStateRef = useRef<TiltState>(createInitialTiltState())
  const reducedMotionRef = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    reducedMotionRef.current = Boolean(mq?.matches)
    const handleChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches
    }
    mq?.addEventListener?.('change', handleChange)

    const tiltState = tiltStateRef.current
    return () => {
      mq?.removeEventListener?.('change', handleChange)
      if (tiltState.raf !== null) {
        cancelAnimationFrame(tiltState.raf)
        tiltState.raf = null
      }
    }
  }, [])

  const applyTiltStyles = () => {
    const el = tiltRef.current
    if (!el)
      return
    const s = tiltStateRef.current
    el.style.setProperty('--rx', `${s.cx.toFixed(2)}deg`)
    el.style.setProperty('--ry', `${s.cy.toFixed(2)}deg`)
    el.style.setProperty('--sc', s.csc.toFixed(3))
    el.style.setProperty('--sx', `${(-s.cy * 0.72 + 2).toFixed(2)}px`)
    el.style.setProperty('--sy', `${(s.cx * 0.62 + 8).toFixed(2)}px`)
    el.style.setProperty('--gx', `${s.cgx.toFixed(1)}%`)
    el.style.setProperty('--gy', `${s.cgy.toFixed(1)}%`)
    el.style.setProperty('--sheen-angle', `${s.cang.toFixed(1)}deg`)
    el.style.setProperty('--glare-op', s.cgl.toFixed(2))
    el.style.setProperty('--par-x', `${s.cpx.toFixed(2)}px`)
    el.style.setProperty('--par-y', `${s.cpy.toFixed(2)}px`)
  }

  const scheduleTick = () => {
    if (reducedMotionRef.current)
      return
    const s = tiltStateRef.current
    if (s.raf !== null)
      return

    const tick = () => {
      const ease = 0.14
      s.cx += (s.tx - s.cx) * ease
      s.cy += (s.ty - s.cy) * ease
      s.csc += (s.tsc - s.csc) * ease
      s.cgx += (s.tgx - s.cgx) * ease
      s.cgy += (s.tgy - s.cgy) * ease
      s.cang += (s.tang - s.cang) * ease
      s.cgl += (s.tgl - s.cgl) * ease
      s.cpx += (s.tpx - s.cpx) * ease
      s.cpy += (s.tpy - s.cpy) * ease
      applyTiltStyles()

      const done
        = Math.abs(s.tx - s.cx) < 0.04
        && Math.abs(s.ty - s.cy) < 0.04
        && Math.abs(s.tsc - s.csc) < 0.001
        && Math.abs(s.tgx - s.cgx) < 0.1
        && Math.abs(s.tgy - s.cgy) < 0.1
        && Math.abs(s.tang - s.cang) < 0.15

      if (!done)
        s.raf = requestAnimationFrame(tick)
      else
        s.raf = null
    }

    s.raf = requestAnimationFrame(tick)
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reducedMotionRef.current)
      return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height)
      return

    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    const s = tiltStateRef.current
    s.tx = (0.5 - py) * 32
    s.ty = (px - 0.5) * 32
    s.tsc = 1.05
    s.tgx = px * 100
    s.tgy = py * 100
    s.tang = 216 + (px - 0.5) * 86 + (py - 0.5) * 48
    s.tgl = 0.98
    s.tpx = (0.5 - px) * 14
    s.tpy = (0.5 - py) * 10
    scheduleTick()
  }

  const handlePointerLeave = () => {
    const s = tiltStateRef.current
    s.tx = 0
    s.ty = 0
    s.tsc = 1
    s.tgx = 32
    s.tgy = 22
    s.tang = 216
    s.tgl = 0.78
    s.tpx = 0
    s.tpy = 0
    scheduleTick()
  }

  const handleClick = () => {
    if (flippable) {
      const next = !isFlipped
      if (!isControlled)
        setInternalFlipped(next)
      onFlippedChange?.(next)
    }
    onClick?.()
  }

  const pinStops = METAL_PIN_STOPS[resolvedMetal]

  const innerContent = (
    <div ref={tiltRef} className="brooch-badge-tilt">
      <div className="brooch-badge-shadow" aria-hidden="true" />
      <div className="brooch-badge-flipper">
        {EDGE_LAYERS.map(layer => (
          <div
            key={layer}
            className={`brooch-badge-edge brooch-badge-edge-${layer}`}
            aria-hidden="true"
          />
        ))}

        {/* Front: slim polished metal bezel + thick epoxy resin dome */}
        <div className="brooch-badge-face brooch-badge-face-front">
          <div className="brooch-badge-bezel" aria-hidden="true" />
          <div className="brooch-badge-well">
            <img
              className="brooch-badge-art"
              src={resolvedSrc}
              alt={resolvedAlt}
              draggable={false}
              loading="lazy"
              decoding="async"
            />
            <div className="brooch-badge-recess" aria-hidden="true" />
            <div className="brooch-badge-caustic" aria-hidden="true" />
            <svg
              className="brooch-badge-window"
              viewBox="0 0 200 200"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={windowGradId} x1="0" y1="0" x2="0.4" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
                  <stop offset="55%" stopColor="#ffffff" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 38,68 C 52,22 108,10 152,32 C 118,22 72,34 46,74 C 42,79 36,75 38,68 Z"
                fill={`url(#${windowGradId})`}
              />
              <ellipse
                cx="44"
                cy="86"
                rx="4.5"
                ry="7.5"
                transform="rotate(26 44 86)"
                fill="rgba(255,255,255,0.42)"
              />
            </svg>
            <div className="brooch-badge-glare" aria-hidden="true" />
          </div>
          <div className="brooch-badge-glare brooch-badge-glare-rim" aria-hidden="true" />
        </div>

        {/* Back: sandblasted cast-metal plate with rollover safety clasp */}
        <div className="brooch-badge-face brooch-badge-face-back" aria-hidden={!isFlipped}>
          <div className="brooch-badge-backplate">
            <div className="brooch-badge-backplate-recess" aria-hidden="true" />
            <svg
              className="brooch-badge-backplate-svg"
              viewBox="0 0 200 200"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={pinGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={pinStops.hi} />
                  <stop offset="46%" stopColor={pinStops.mid} />
                  <stop offset="100%" stopColor={pinStops.lo} />
                </linearGradient>
                <filter id={grainFilterId}>
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.92"
                    numOctaves="3"
                    stitchTiles="stitch"
                  />
                  <feColorMatrix type="saturate" values="0" />
                </filter>
              </defs>
              <circle cx="100" cy="100" r="84" filter={`url(#${grainFilterId})`} opacity="0.14" />
              <circle
                cx="100"
                cy="100"
                r="76"
                fill="none"
                stroke="rgba(0,0,0,0.22)"
                strokeWidth="0.9"
                strokeDasharray="2 3"
              />

              <text
                x="100"
                y="62"
                textAnchor="middle"
                fontSize="13"
                letterSpacing="2.2"
                className="brooch-badge-backplate-ink"
              >
                {resolvedTitle}
              </text>
              <text
                x="100"
                y="138"
                textAnchor="middle"
                fontSize="12"
                letterSpacing="1.6"
                className="brooch-badge-backplate-ink"
              >
                {resolvedSerial}
              </text>
              <text
                x="100"
                y="156"
                textAnchor="middle"
                fontSize="12"
                letterSpacing="1"
                className="brooch-badge-backplate-ink"
                opacity="0.7"
              >
                {resolvedEdition}
              </text>

              {/* Cast shadow beneath pin bar & hinge/clasp */}
              <ellipse cx="47" cy="106" rx="10" ry="7" fill="rgba(0,0,0,0.34)" />
              <ellipse cx="151" cy="106" rx="9" ry="7" fill="rgba(0,0,0,0.34)" />
              <path
                d="M 48,105 L 154,104"
                stroke="rgba(0,0,0,0.32)"
                strokeWidth="4.6"
                strokeLinecap="round"
              />

              {/* Left hinge barrel base plate + rivet */}
              <rect
                x="37"
                y="92"
                width="18"
                height="16"
                rx="5"
                fill={`url(#${pinGradId})`}
                stroke="rgba(0,0,0,0.36)"
                strokeWidth="0.8"
              />
              <rect
                x="44"
                y="89"
                width="7"
                height="22"
                rx="3"
                fill={`url(#${pinGradId})`}
                stroke="rgba(0,0,0,0.34)"
                strokeWidth="0.7"
              />
              <circle cx="47.5" cy="100" r="2.2" fill="rgba(0,0,0,0.38)" />

              {/* Right C-shaped rollover safety clasp */}
              <rect
                x="142"
                y="91"
                width="18"
                height="18"
                rx="6"
                fill={`url(#${pinGradId})`}
                stroke="rgba(0,0,0,0.36)"
                strokeWidth="0.8"
              />
              <path
                d="M 145,96 C 154,93 159,98 156,104 C 153,108 147,108 145,104"
                fill="none"
                stroke={pinStops.hi}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="151" cy="100" r="3.6" fill="rgba(0,0,0,0.32)" />

              {/* Tapered metallic pin needle locked inside clasp */}
              <polygon
                points="48,97.4 148,98.6 164,100 148,101.4 48,102.6"
                fill={`url(#${pinGradId})`}
                stroke="rgba(0,0,0,0.28)"
                strokeWidth="0.5"
              />
              <line
                x1="50"
                y1="99"
                x2="146"
                y2="99.3"
                stroke="rgba(255,255,255,0.78)"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
              <rect
                x="146"
                y="96.5"
                width="7"
                height="7"
                rx="2"
                fill={`url(#${pinGradId})`}
                stroke="rgba(0,0,0,0.35)"
                strokeWidth="0.6"
              />
            </svg>
            <div className="brooch-badge-glare brooch-badge-glare-back" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  )

  const stageStyle = { width: size, height: size }

  if (flippable || onClick) {
    return (
      <button
        type="button"
        className={cn('brooch-badge-stage shrink-0', className)}
        style={stageStyle}
        data-metal={resolvedMetal}
        data-flippable={flippable ? 'true' : 'false'}
        data-flipped={isFlipped ? 'true' : 'false'}
        aria-pressed={flippable ? isFlipped : undefined}
        aria-label={ariaLabel ?? (flippable ? `${resolvedAlt}，点击${isFlipped ? '翻回正面' : '翻看背面别针'}` : resolvedAlt)}
        title={tooltip ?? (flippable ? (isFlipped ? '点击翻回正面' : '点击翻看背面别针') : undefined)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
      >
        {innerContent}
      </button>
    )
  }

  return (
    <div
      role="img"
      aria-label={resolvedAlt}
      className={cn('brooch-badge-stage shrink-0', className)}
      style={stageStyle}
      data-metal={resolvedMetal}
      data-flippable="false"
      data-flipped={isFlipped ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {innerContent}
    </div>
  )
}

export interface PigBroochSetProps {
  size?: number
  flippable?: boolean
  showCaptions?: boolean
  className?: string
}

export function PigBroochSet({
  size = 196,
  flippable = true,
  showCaptions = true,
  className,
}: PigBroochSetProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-start justify-center gap-6 sm:gap-8',
        className,
      )}
    >
      {PIG_BROOCH_LIST.map(item => (
        <figure key={item.variant} className="flex flex-col items-center gap-3 shrink-0">
          <BroochBadge
            variant={item.variant}
            size={size}
            flippable={flippable}
          />
          {showCaptions && (
            <figcaption className="text-center leading-tight">
              <div className="text-sm font-heading text-foreground">
                {item.label}
              </div>
              <div className="mt-0.5 text-xs text-foreground/60">
                {item.subtitle}
              </div>
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  )
}

export type FloatingPosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'

export interface FloatingBroochProps extends Omit<BroochBadgeProps, 'className'> {
  position?: FloatingPosition
  offset?: { x?: number, y?: number }
  scrollY?: number
  scrollProgress?: number
  targetSelector?: string
  hideAfterScrollY?: number
  once?: boolean
  zIndex?: number
  wrapperClassName?: string
  className?: string
  onVisibilityChange?: (visible: boolean) => void
}

export function FloatingBrooch({
  position = 'bottom-right',
  offset,
  scrollY,
  scrollProgress,
  targetSelector,
  hideAfterScrollY,
  once = false,
  zIndex = 40,
  wrapperClassName,
  className,
  onVisibilityChange,
  size = 112,
  ...badgeProps
}: FloatingBroochProps) {
  const [visible, setVisible] = useState(false)
  const hasRevealedRef = useRef(false)
  const lastVisibleRef = useRef(false)
  const onVisibilityChangeRef = useRef(onVisibilityChange)

  useEffect(() => {
    onVisibilityChangeRef.current = onVisibilityChange
  }, [onVisibilityChange])

  useEffect(() => {
    let rafId: number | null = null

    const evaluate = () => {
      rafId = null

      if (once && hasRevealedRef.current)
        return

      const currentY = window.scrollY || 0
      let shouldShow = false

      if (targetSelector) {
        const el = document.querySelector(targetSelector)
        if (el)
          shouldShow = el.getBoundingClientRect().top <= window.innerHeight * 0.75
      }
      else if (scrollProgress !== undefined) {
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight,
        )
        const ratio = maxScroll > 0 ? currentY / maxScroll : 0
        shouldShow = ratio >= scrollProgress
      }
      else {
        const threshold = scrollY ?? 320
        shouldShow = currentY >= threshold
      }

      if (hideAfterScrollY !== undefined && currentY > hideAfterScrollY)
        shouldShow = false

      if (shouldShow)
        hasRevealedRef.current = true

      if (lastVisibleRef.current !== shouldShow) {
        lastVisibleRef.current = shouldShow
        setVisible(shouldShow)
        onVisibilityChangeRef.current?.(shouldShow)
      }
    }

    const scheduleEvaluate = () => {
      if (rafId !== null)
        return
      rafId = requestAnimationFrame(evaluate)
    }

    evaluate()
    window.addEventListener('scroll', scheduleEvaluate, { passive: true })
    window.addEventListener('resize', scheduleEvaluate, { passive: true })

    return () => {
      window.removeEventListener('scroll', scheduleEvaluate)
      window.removeEventListener('resize', scheduleEvaluate)
      if (rafId !== null)
        cancelAnimationFrame(rafId)
    }
  }, [scrollY, scrollProgress, targetSelector, hideAfterScrollY, once])

  const offsetX = offset?.x ?? 24
  const offsetY = offset?.y ?? 24
  const anchorStyle: CSSProperties = {
    zIndex,
    ...(position.startsWith('top') ? { top: offsetY } : { bottom: offsetY }),
    ...(position.endsWith('left') ? { left: offsetX } : { right: offsetX }),
  }

  return (
    <div
      className={cn('brooch-floating-anchor', wrapperClassName)}
      data-visible={visible ? 'true' : 'false'}
      aria-hidden={!visible}
      style={anchorStyle}
    >
      <BroochBadge size={size} className={className} {...badgeProps} />
    </div>
  )
}
