import { RotateCw } from 'lucide-react'
import { useState } from 'react'
import type { HomeFootprintPlace } from '@/lib/home-types'
import { cn } from '@/lib/utils'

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
  places,
  className,
}: {
  places: HomeFootprintPlace[]
  className?: string
}) {
  const [index, setIndex] = useState(0)

  if (!places.length)
    return null

  const current = places[index]
  const coordsLabel = formatCoords(current.coords)
  const counterLabel = `${String(index + 1).padStart(2, '0')}/${String(places.length).padStart(2, '0')}`

  function handleCycle() {
    setIndex(prev => (prev + 1) % places.length)
  }

  return (
    <button
      type="button"
      onClick={handleCycle}
      title="点击切换下一站去过的城市"
      className={cn(
        'group flex cursor-pointer flex-col justify-between rounded-base border-2 border-border bg-secondary-background p-3 text-left shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none active:translate-x-1 active:translate-y-1',
        className,
      )}
    >
      <div className="flex w-full items-center justify-between gap-1.5">
        <span className="rounded-base border-2 border-border bg-[#05E17A] px-1.5 py-0.5 font-mono text-[10px] font-heading text-black">
          {index === 0 ? 'LAST TRIP' : 'VISITED'}
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] opacity-75">
          <span>{counterLabel}</span>
          <RotateCw className="size-3 transition-transform duration-200 group-hover:rotate-45" />
        </span>
      </div>

      <div
        key={current.label}
        className="mt-1.5 w-full min-w-0 animate-in fade-in-0 slide-in-from-bottom-1 duration-150"
      >
        <p className="truncate text-base font-heading">
          {current.label}
        </p>
        {coordsLabel && (
          <p className="truncate font-mono text-[11px] opacity-70">
            {coordsLabel}
          </p>
        )}
      </div>
    </button>
  )
}
