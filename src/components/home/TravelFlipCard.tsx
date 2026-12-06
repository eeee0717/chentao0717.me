import { Plane } from 'lucide-react'
import { useState } from 'react'
import type { HomeFootprintPlace } from '@/lib/home-types'
import { cn } from '@/lib/utils'

const CITY_CODES: Record<string, string> = {
  嘉兴: 'JXN',
  千岛湖: 'QDH',
  台州: 'HYN',
  绍兴: 'SXZ',
  平潭: 'PTN',
  重庆: 'CKG',
  成都: 'CTU',
  天津: 'TSN',
  昆明: 'KMG',
  贵阳: 'KWE',
  厦门: 'XMN',
  桂林: 'KWL',
  上海: 'SHA',
  北京: 'PEK',
  杭州: 'HGH',
  首尔: 'ICN',
}

const BARCODE_BARS = [
  { x: 0, w: 2 },
  { x: 3.5, w: 1 },
  { x: 6, w: 3 },
  { x: 10.5, w: 1 },
  { x: 13, w: 2 },
  { x: 16.5, w: 1 },
  { x: 19, w: 2.5 },
  { x: 23, w: 1 },
  { x: 25.5, w: 3 },
  { x: 30, w: 1.5 },
  { x: 33, w: 1 },
  { x: 35.5, w: 2.5 },
  { x: 39.5, w: 1.5 },
]

function getPlaceCode(label: string): string {
  return CITY_CODES[label] ?? 'DST'
}

function formatCoords(coords?: string): string {
  if (!coords)
    return ''

  const [latStr, lngStr] = coords.split(',').map(part => part.trim())
  const lat = Number(latStr)
  const lng = Number(lngStr)
  if (Number.isNaN(lat) || Number.isNaN(lng))
    return coords

  const latDir = lat >= 0 ? 'N' : 'S'
  const lngDir = lng >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lng).toFixed(2)}°${lngDir}`
}

export function TravelFlipCard({
  place,
  tripNumber,
  fromCode = 'HGH',
  fromLabel = '杭州',
  className,
}: {
  place: HomeFootprintPlace
  tripNumber: number
  fromCode?: string
  fromLabel?: string
  className?: string
}) {
  const [flipped, setFlipped] = useState(false)

  const coordsLabel = formatCoords(place.coords)
  const resolvedFromLabel = place.from ?? fromLabel
  const resolvedFromCode = place.from ? getPlaceCode(place.from) : fromCode
  const destCode = getPlaceCode(place.label)
  const serial = `NO.${String(tripNumber).padStart(2, '0')}`

  return (
    <button
      type="button"
      onClick={() => setFlipped(prev => !prev)}
      aria-pressed={flipped}
      title={flipped ? '点击翻回正面' : '点击翻转为登机牌'}
      className={cn(
        'group block w-full cursor-pointer text-left [perspective:1000px]',
        className,
      )}
    >
      <div
        className={cn(
          'grid h-full w-full transition-transform duration-500 ease-out [transform-style:preserve-3d]',
          flipped
            ? '[transform:rotateY(180deg)]'
            : '[transform:rotateY(0deg)]',
        )}
      >
        <div className="col-start-1 row-start-1 flex flex-col justify-between rounded-base border-2 border-border bg-secondary-background p-3 shadow-shadow transition-shadow [backface-visibility:hidden] [-webkit-backface-visibility:hidden] group-hover:shadow-none">
          <div className="flex w-full items-center justify-between gap-1.5">
            <span className="rounded-base border-2 border-border bg-[#05E17A] px-1.5 py-0.5 font-mono text-[10px] font-heading text-black">
              最近足迹
            </span>
            <Plane className="size-3.5 shrink-0 opacity-75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>

          <div className="mt-1.5 w-full min-w-0">
            <p className="truncate text-base font-heading">
              {place.label}
            </p>
            {coordsLabel && (
              <p className="truncate font-mono text-[11px] opacity-70">
                {coordsLabel}
              </p>
            )}
          </div>
        </div>

        <div className="col-start-1 row-start-1 flex overflow-hidden rounded-base border-2 border-border bg-secondary-background text-foreground shadow-shadow transition-shadow [transform:rotateY(180deg)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] group-hover:shadow-none">
          <div className="flex min-w-0 flex-1 flex-col justify-between px-2.5 py-2">
            <span className="font-mono text-[9px] font-heading tracking-wider opacity-60">
              登机牌
            </span>

            <div className="flex items-center gap-1.5 font-heading text-sm leading-none tracking-tight">
              <span>{resolvedFromCode}</span>
              <span className="h-px flex-1 border-t border-dashed border-foreground/35" aria-hidden="true" />
              <Plane className="size-3 shrink-0 text-[#05E17A]" />
              <span className="h-px flex-1 border-t border-dashed border-foreground/35" aria-hidden="true" />
              <span>{destCode}</span>
            </div>

            <div className="flex items-center justify-between gap-1 font-mono text-[10px] opacity-75">
              <span className="truncate">
                {resolvedFromLabel}
                {' '}
                →
                {' '}
                {place.label}
              </span>
              <span className="shrink-0">{serial}</span>
            </div>
          </div>

          <div className="relative flex w-[34%] shrink-0 flex-col items-center justify-between border-l-2 border-dashed border-border bg-[#05E17A] px-2 py-2 text-black">
            <span
              aria-hidden="true"
              className="absolute -top-[6px] -left-[6px] size-2.5 rounded-full border-2 border-border bg-background"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-[6px] -left-[6px] size-2.5 rounded-full border-2 border-border bg-background"
            />

            <div className="text-center">
              <p className="font-mono text-[8px] font-heading tracking-wider opacity-75">
                座位
              </p>
              <p className="font-heading text-xs leading-tight">
                01A
              </p>
            </div>

            <svg
              viewBox="0 0 41 18"
              className="h-5 w-full"
              aria-hidden="true"
              preserveAspectRatio="none"
            >
              {BARCODE_BARS.map(bar => (
                <rect
                  key={bar.x}
                  x={bar.x}
                  y={0}
                  width={bar.w}
                  height={18}
                  fill="#000000"
                />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </button>
  )
}
