import type { Ref } from 'react'
import type { CollectionEntry } from '@/lib/collections'
import { SOCIAL_CARD_THEME } from '@/lib/social-card-theme'

export type PosterOrientation = 'landscape' | 'portrait'

export const COLLECTION_POSTER_WIDTH = 1080
export const COLLECTION_POSTER_LANDSCAPE_WIDTH = 1760

const MONO_FONT = `'Geist Mono', 'Noto Sans SC', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
const DISPLAY_FONT = `'Noto Sans SC', system-ui, -apple-system, 'PingFang SC', sans-serif`

const BARCODE_BARS = [
  { x: 0, w: 4 },
  { x: 7, w: 2 },
  { x: 12, w: 7 },
  { x: 22, w: 3 },
  { x: 28, w: 2 },
  { x: 34, w: 6 },
  { x: 44, w: 2 },
  { x: 49, w: 5 },
  { x: 58, w: 2 },
  { x: 64, w: 8 },
  { x: 76, w: 3 },
  { x: 83, w: 2 },
  { x: 89, w: 5 },
  { x: 98, w: 3 },
  { x: 105, w: 7 },
  { x: 116, w: 2 },
  { x: 122, w: 4 },
  { x: 130, w: 2 },
  { x: 136, w: 6 },
  { x: 146, w: 3 },
  { x: 153, w: 2 },
  { x: 159, w: 7 },
  { x: 170, w: 3 },
  { x: 177, w: 5 },
  { x: 186, w: 2 },
  { x: 192, w: 4 },
  { x: 200, w: 7 },
  { x: 211, w: 2 },
  { x: 217, w: 5 },
  { x: 226, w: 3 },
  { x: 233, w: 7 },
]

const RANK_COLORS = ['#FACC00', '#00DC82', '#FF5E7E']

function getGridColumns(count: number, orientation: PosterOrientation): number {
  if (orientation === 'landscape') {
    if (count <= 6)
      return Math.max(count, 1)
    if (count <= 12)
      return 6
    if (count <= 24)
      return 8
    if (count <= 40)
      return 10
    return 12
  }

  if (count <= 3)
    return Math.max(count, 1)
  if (count <= 8)
    return 4
  if (count <= 20)
    return 5
  return 6
}

export function AnnualCollectionPoster({
  year,
  items,
  allItemsCount,
  orientation = 'portrait',
  qrDataUrl,
  posterRef,
  avatarSrc = '/avatar.png',
}: {
  year: string
  items: CollectionEntry[]
  allItemsCount: number
  orientation?: PosterOrientation
  qrDataUrl?: string
  posterRef?: Ref<HTMLDivElement>
  avatarSrc?: string
}) {
  const tokens = SOCIAL_CARD_THEME
  const isLandscape = orientation === 'landscape'
  const posterWidth = isLandscape ? COLLECTION_POSTER_LANDSCAPE_WIDTH : COLLECTION_POSTER_WIDTH
  const total = items.length
  const recommendedItems = items
    .filter(item => Boolean(item.recommend))
    .sort((a, b) => {
      const orderA = typeof a.recommend === 'number' ? a.recommend : Number.MAX_SAFE_INTEGER
      const orderB = typeof b.recommend === 'number' ? b.recommend : Number.MAX_SAFE_INTEGER
      if (orderA !== orderB)
        return orderA - orderB
      return (b.rating ?? -1) - (a.rating ?? -1)
    })
    .slice(0, 3)
  const ratedItems = items.filter(
    (item): item is CollectionEntry & { rating: number } => typeof item.rating === 'number',
  )
  const hasExplicitRecommendations = recommendedItems.length > 0
  const topItems = hasExplicitRecommendations
    ? recommendedItems
    : [...ratedItems].sort((a, b) => b.rating - a.rating).slice(0, 3)
  const topBadgeLabel = hasExplicitRecommendations
    ? `年度推荐 · TOP ${topItems.length}`
    : `年度高分精选 · TOP ${topItems.length}`
  const topCommandLabel = hasExplicitRecommendations
    ? `$ pick --top=${topItems.length}`
    : '$ sort --by=rating'

  const columns = getGridColumns(total, orientation)
  const titlesLabel = total < allItemsCount
    ? `ALL TITLES · ${total} / ${allItemsCount}`
    : `ALL TITLES · ${total}`

  const topStrip = topItems.length > 0
    ? (
      <div
        style={{
          flex: isLandscape ? 1 : undefined,
          minWidth: isLandscape ? 0 : undefined,
          margin: isLandscape ? 0 : '0 28px 22px',
          padding: '14px 18px',
          backgroundColor: '#EFFDF5',
          border: `3px solid ${tokens.border}`,
          borderRadius: 10,
          boxShadow: `5px 5px 0px 0px ${tokens.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: MONO_FONT,
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              padding: '3px 9px',
              borderRadius: 5,
              border: `2px solid ${tokens.border}`,
              backgroundColor: '#00DC82',
              color: '#000000',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.04em',
            }}
          >
            {topBadgeLabel}
          </span>
          <span style={{ fontSize: 12, fontWeight: 700, color: tokens.sheetMuted }}>
            {topCommandLabel}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${topItems.length}, minmax(0, 1fr))`,
            gap: 12,
          }}
        >
          {topItems.map((item, idx) => (
            <div
              key={`top-${item.id}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                minWidth: 0,
                padding: '8px 10px',
                borderRadius: 8,
                backgroundColor: '#FFFFFF',
                border: `2.5px solid ${tokens.border}`,
                boxShadow: `3px 3px 0px 0px ${tokens.border}`,
              }}
            >
              <img
                src={item.cover}
                alt={item.displayName}
                loading="eager"
                decoding="sync"
                style={{
                  width: 44,
                  height: 66,
                  borderRadius: 5,
                  border: `2px solid ${tokens.border}`,
                  objectFit: 'cover',
                  flexShrink: 0,
                  display: 'block',
                  backgroundColor: '#EFFDF5',
                }}
              />
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, fontFamily: MONO_FONT }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      padding: '2px 6px',
                      borderRadius: 4,
                      border: `2px solid ${tokens.border}`,
                      backgroundColor: RANK_COLORS[idx] ?? '#FACC00',
                      color: '#000000',
                      fontSize: 11,
                      fontWeight: 900,
                      lineHeight: 1.2,
                    }}
                  >
                    {`#0${idx + 1}`}
                  </span>
                  {item.rating != null && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        color: '#000000',
                        fontSize: 13,
                        fontWeight: 900,
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="#FACC00" stroke="#000000" strokeWidth="1.8" aria-hidden="true">
                        <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                      </svg>
                      {item.rating.toFixed(1)}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    color: tokens.sheetText,
                    fontSize: 14,
                    fontWeight: 700,
                    lineHeight: 1.3,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {item.displayName}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      )
    : null

  return (
    <div
      ref={posterRef}
      style={{
        width: posterWidth,
        padding: 32,
        boxSizing: 'border-box',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: tokens.canvasBg,
        backgroundImage: `radial-gradient(circle, ${tokens.dotColor} 2px, transparent 2px)`,
        backgroundSize: '24px 24px',
        fontFamily: DISPLAY_FONT,
        color: tokens.sheetText,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: tokens.sheetBg,
          border: `5px solid ${tokens.border}`,
          borderRadius: 14,
          boxShadow: `12px 12px 0px 0px ${tokens.shadow}`,
          overflow: 'hidden',
        }}
      >
        {/* Top Chrome Bar */}
        <div
          style={{
            height: 56,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            backgroundColor: tokens.chromeBg,
            color: tokens.chromeText,
            borderBottom: `4px solid ${tokens.border}`,
            fontFamily: MONO_FONT,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 14, height: 14, borderRadius: 9999, backgroundColor: '#FF4D50', border: `2.5px solid ${tokens.border}`, display: 'flex' }} />
            <span style={{ width: 14, height: 14, borderRadius: 9999, backgroundColor: '#FACC00', border: `2.5px solid ${tokens.border}`, display: 'flex' }} />
            <span style={{ width: 14, height: 14, borderRadius: 9999, backgroundColor: '#00DC82', border: `2.5px solid ${tokens.border}`, display: 'flex' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ display: 'flex', padding: '4px 10px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: '#FFFFFF', color: '#000000', fontSize: 13, fontWeight: 700, letterSpacing: '0.04em' }}>
              ANNUAL ARCHIVE
            </span>
            <span style={{ display: 'flex', padding: '4px 10px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: '#FFFFFF', color: '#000000', fontSize: 13, fontWeight: 700, letterSpacing: '0.04em' }}>
              CHENTAO0717.CN
            </span>
          </div>
        </div>

        {/* Hero Header & TOP 3 Strip */}
        {isLandscape
          ? (
            <div
              style={{
                padding: '22px 28px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 28,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 48,
                    fontWeight: 900,
                    lineHeight: 1.08,
                    letterSpacing: '-0.03em',
                    color: tokens.sheetText,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {`${year} 年度收藏`}
                </h2>
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  style={{ flexShrink: 0 }}
                  aria-hidden="true"
                >
                  <path d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z" fill={tokens.chromeBg} stroke={tokens.border} strokeWidth="1.8" />
                </svg>
              </div>
              {topStrip}
            </div>
            )
          : (
            <>
              <div
                style={{
                  padding: '26px 28px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <h2
                  style={{
                    margin: 0,
                    fontSize: 54,
                    fontWeight: 900,
                    lineHeight: 1.08,
                    letterSpacing: '-0.03em',
                    color: tokens.sheetText,
                  }}
                >
                  {`${year} 年度收藏`}
                </h2>
                <svg
                  width="34"
                  height="34"
                  viewBox="0 0 24 24"
                  style={{ flexShrink: 0 }}
                  aria-hidden="true"
                >
                  <path d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z" fill={tokens.chromeBg} stroke={tokens.border} strokeWidth="1.8" />
                </svg>
              </div>
              {topStrip}
            </>
            )}

        {/* Cover Wall Grid */}
        <div style={{ padding: '0 28px 26px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                display: 'inline-flex',
                padding: '4px 10px',
                borderRadius: 6,
                border: `2.5px solid ${tokens.border}`,
                backgroundColor: '#FFFFFF',
                color: '#000000',
                fontFamily: MONO_FONT,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.06em',
                flexShrink: 0,
              }}
            >
              {titlesLabel}
            </span>
            <span style={{ flex: 1, height: 0, borderTop: '2.5px dashed rgba(0, 0, 0, 0.3)' }} />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              gap: isLandscape ? 12 : 14,
            }}
          >
            {items.map(item => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  backgroundColor: '#FFFFFF',
                  border: `2.5px solid ${tokens.border}`,
                  borderRadius: 8,
                  boxShadow: `3px 3px 0px 0px ${tokens.border}`,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '2 / 3',
                    borderBottom: `2.5px solid ${tokens.border}`,
                    backgroundColor: '#EFFDF5',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={item.cover}
                    alt={item.displayName}
                    loading="eager"
                    decoding="sync"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />

                  {item.status === 'in_progress' && (
                    <span
                      style={{
                        position: 'absolute',
                        top: isLandscape ? 5 : 6,
                        left: isLandscape ? 5 : 6,
                        padding: isLandscape ? '2px 5px' : '2px 6px',
                        borderRadius: 4,
                        border: `2px solid ${tokens.border}`,
                        backgroundColor: '#FACC00',
                        color: '#000000',
                        fontFamily: MONO_FONT,
                        fontSize: isLandscape ? 9.5 : 10,
                        fontWeight: 700,
                        lineHeight: 1.2,
                      }}
                    >
                      进行中
                    </span>
                  )}

                  {item.status === 'wishlist' && (
                    <span
                      style={{
                        position: 'absolute',
                        top: isLandscape ? 5 : 6,
                        left: isLandscape ? 5 : 6,
                        padding: isLandscape ? '2px 5px' : '2px 6px',
                        borderRadius: 4,
                        border: `2px solid ${tokens.border}`,
                        backgroundColor: '#FFFDF5',
                        color: '#000000',
                        fontFamily: MONO_FONT,
                        fontSize: isLandscape ? 9.5 : 10,
                        fontWeight: 700,
                        lineHeight: 1.2,
                      }}
                    >
                      想看
                    </span>
                  )}

                  {item.rating != null && (
                    <span
                      style={{
                        position: 'absolute',
                        top: isLandscape ? 5 : 6,
                        right: isLandscape ? 5 : 6,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        padding: isLandscape ? '2px 5px' : '2px 6px',
                        borderRadius: 4,
                        border: `2px solid ${tokens.border}`,
                        backgroundColor: '#000000',
                        color: '#FACC00',
                        fontFamily: MONO_FONT,
                        fontSize: isLandscape ? 9.5 : 10,
                        fontWeight: 700,
                        lineHeight: 1.2,
                      }}
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="#FACC00" aria-hidden="true">
                        <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                      </svg>
                      {item.rating.toFixed(1)}
                    </span>
                  )}
                </div>

                <div
                  style={{
                    padding: isLandscape ? '6px 7px 7px' : '7px 8px 8px',
                    minHeight: isLandscape ? 40 : 44,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                  }}
                >
                  <span
                    style={{
                      fontSize: isLandscape ? 11.5 : 12,
                      fontWeight: 700,
                      lineHeight: 1.3,
                      color: tokens.sheetText,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {item.displayName}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ticket-Stub Footer */}
        <div
          style={{
            position: 'relative',
            backgroundColor: tokens.railBg,
            color: tokens.railText,
            borderTop: `4px dashed ${tokens.border}`,
            padding: '20px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: -14,
              left: -14,
              width: 24,
              height: 24,
              borderRadius: 9999,
              backgroundColor: tokens.canvasBg,
              border: `3px solid ${tokens.border}`,
              display: 'flex',
            }}
          />
          <span
            style={{
              position: 'absolute',
              top: -14,
              right: -14,
              width: 24,
              height: 24,
              borderRadius: 9999,
              backgroundColor: tokens.canvasBg,
              border: `3px solid ${tokens.border}`,
              display: 'flex',
            }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  boxSizing: 'border-box',
                  borderRadius: 8,
                  border: `3px solid ${tokens.border}`,
                  boxShadow: `4px 4px 0px 0px ${tokens.border}`,
                  overflow: 'hidden',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  flexShrink: 0,
                }}
              >
                <img
                  src={avatarSrc}
                  alt="槑囿脑袋"
                  width={56}
                  height={56}
                  loading="eager"
                  decoding="sync"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </div>
              <div
                style={{
                  height: 56,
                  padding: '3px 0',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontSize: 22, fontWeight: 900, lineHeight: 1, color: '#000000' }}>
                  槑囿脑袋
                </span>
                <span style={{ fontFamily: MONO_FONT, fontSize: 14, fontWeight: 700, lineHeight: 1, color: '#000000' }}>
                  @0x0717
                </span>
              </div>
            </div>

            <div
              style={{
                height: 56,
                padding: '3px 0',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                fontFamily: MONO_FONT,
              }}
            >
              <svg width="240" height="30" viewBox="0 0 240 30" style={{ display: 'block' }} aria-hidden="true">
                {BARCODE_BARS.map(bar => (
                  <rect key={bar.x} x={bar.x} y={0} width={bar.w} height={30} fill={tokens.railText} />
                ))}
              </svg>
              <span style={{ fontSize: 12, fontWeight: 700, lineHeight: 1, letterSpacing: '0.1em' }}>
                CHENTAO0717.CN
              </span>
            </div>
          </div>

          <div
            style={{
              padding: 8,
              backgroundColor: '#FFFFFF',
              border: `3.5px solid ${tokens.border}`,
              borderRadius: 8,
              boxShadow: `5px 5px 0px 0px ${tokens.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {qrDataUrl
              ? (
                <img
                  src={qrDataUrl}
                  alt={`https://chentao0717.cn/collections#year-${year} 二维码`}
                  width={84}
                  height={84}
                  style={{ width: 84, height: 84, display: 'block' }}
                />
                )
              : (
                <div style={{ width: 84, height: 84, backgroundColor: '#F4F4F5' }} />
                )}
          </div>
        </div>
      </div>
    </div>
  )
}
