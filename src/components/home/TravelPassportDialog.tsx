import { Compass, MapPin, Plane } from 'lucide-react'
import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import type { HomeFootprintGroup, HomeFootprintPlace } from '@/lib/home-types'
import { cn } from '@/lib/utils'

interface SelectedStamp {
  group: string
  place: HomeFootprintPlace
}

function formatCoords(coords?: string): string {
  if (!coords)
    return 'COORDINATES UNAVAILABLE'

  const [latStr, lngStr] = coords.split(',').map(part => part.trim())
  const lat = Number(latStr)
  const lng = Number(lngStr)
  if (Number.isNaN(lat) || Number.isNaN(lng))
    return coords

  const latDir = lat >= 0 ? 'N' : 'S'
  const lngDir = lng >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lng).toFixed(2)}°${lngDir}`
}

export function TravelPassportDialog({
  recentPlaces,
  groups,
  className,
}: {
  recentPlaces: string[]
  groups: HomeFootprintGroup[]
  className?: string
}) {
  const visitedGroup = groups.find(group => group.label === 'Visited')
  const residenceGroup = groups.find(group => group.label === 'Residence')
  const airportsGroup = groups.find(group => group.label === 'Airports')
  const wishlistGroup = groups.find(group => group.label === 'Wishlist')

  const initialPlace = visitedGroup?.places[0]
    ?? groups[0]?.places[0]
    ?? { label: recentPlaces[0] ?? 'Hangzhou' }

  const [selected, setSelected] = useState<SelectedStamp>({
    group: visitedGroup?.label ?? groups[0]?.label ?? 'Visited',
    place: initialPlace,
  })

  const orderedGroups = [
    residenceGroup,
    visitedGroup,
    airportsGroup,
    wishlistGroup,
  ].filter((group): group is HomeFootprintGroup => Boolean(group))

  return (
    <Dialog>
      <DialogTrigger
        type="button"
        title="点击打开旅行护照印章墙"
        className={cn(
          'group flex cursor-pointer flex-col justify-between rounded-base border-2 border-border bg-secondary-background p-3 text-left shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none',
          className,
        )}
      >
        <div className="flex w-full items-center justify-between gap-1.5">
          <span className="rounded-base border-2 border-border bg-[#05E17A] px-1.5 py-0.5 font-mono text-[10px] font-heading text-black">
            LAST TRIP
          </span>
          <MapPin className="size-3.5 shrink-0 opacity-75 transition-transform group-hover:-translate-y-0.5" />
        </div>
        <div className="mt-1.5 w-full min-w-0">
          <p className="truncate text-base font-heading group-hover:underline">
            {recentPlaces[0]}
          </p>
          {recentPlaces.length > 1 && (
            <p className="truncate font-mono text-[11px] opacity-70">
              {recentPlaces.slice(1, 3).join(' · ')}
            </p>
          )}
        </div>
      </DialogTrigger>

      <DialogContent className="bg-secondary-background sm:max-w-xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-6">
            <span className="inline-flex items-center gap-1.5 rounded-base border-2 border-border bg-main px-2 py-0.5 font-mono text-xs font-heading text-main-foreground">
              <Compass className="size-3.5" />
              PASSPORT
            </span>
            <span className="rounded-base border-2 border-border bg-background px-2 py-0.5 font-mono text-[11px] font-heading">
              {visitedGroup?.places.length ?? 0}
              {' '}
              Visited
            </span>
            <span className="rounded-base border-2 border-border bg-background px-2 py-0.5 font-mono text-[11px] font-heading">
              {airportsGroup?.places.length ?? 0}
              {' '}
              Airports
            </span>
            <span className="rounded-base border-2 border-border bg-background px-2 py-0.5 font-mono text-[11px] font-heading">
              {wishlistGroup?.places.length ?? 0}
              {' '}
              Wishlist
            </span>
          </div>
          <DialogTitle className="pt-1 text-2xl">
            Travel Passport &amp; City Stamps
          </DialogTitle>
          <DialogDescription className="opacity-80">
            点击任意城市印章查看经纬度坐标（来自 footprints.yaml）。
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3.5">
          {orderedGroups.map(group => (
            <div key={group.label} className="space-y-1.5">
              <p className="font-mono text-[11px] font-heading tracking-wider uppercase opacity-70">
                {group.label}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {group.places.map((place, index) => {
                  const active = selected.group === group.label && selected.place.label === place.label
                  const isNewestVisited = group.label === 'Visited' && index === 0
                  const isWishlist = group.label === 'Wishlist'
                  const isAirport = group.label === 'Airports'

                  return (
                    <button
                      key={`${group.label}-${place.label}`}
                      type="button"
                      onClick={() => setSelected({ group: group.label, place })}
                      onMouseEnter={() => setSelected({ group: group.label, place })}
                      aria-pressed={active}
                      className={cn(
                        'inline-flex cursor-pointer items-center gap-1.5 rounded-base border-2 px-2.5 py-1 font-mono text-xs font-heading transition-colors',
                        isWishlist ? 'border-dashed border-border' : 'border-border',
                        active
                          ? 'bg-main text-main-foreground'
                          : 'bg-background text-foreground hover:bg-main/20',
                      )}
                    >
                      {place.current && (
                        <span className="size-2 rounded-full bg-[#05E17A] ring-1 ring-border" />
                      )}
                      {isAirport && <Plane className="size-3" />}
                      <span>{place.label}</span>
                      {isNewestVisited && (
                        <span className="rounded-base border border-border bg-[#FACC00] px-1 py-px text-[9px] leading-none text-black">
                          NEW
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-base border-2 border-border bg-[#14171f] px-3.5 py-2.5 font-mono text-xs text-[#e6edf3]">
          <div className="flex items-center gap-2">
            <span className="rounded-base bg-[#05E17A] px-1.5 py-0.5 text-[10px] font-heading text-black uppercase">
              {selected.group}
            </span>
            <span className="font-heading text-white">{selected.place.label}</span>
          </div>
          <span className="text-[#FACC00]">
            {formatCoords(selected.place.coords)}
          </span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
