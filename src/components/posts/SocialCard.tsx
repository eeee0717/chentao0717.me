import type { CSSProperties, RefObject } from 'react'
import type { PostSummary } from '@/lib/post-types'
import { formatPostDate } from '@/lib/post-types'
import type { SocialCardMode } from '@/lib/social-card-theme'
import {
  SOCIAL_CARD_HEIGHT,
  SOCIAL_CARD_THEME,
  SOCIAL_CARD_WIDTH,
  getSocialCardTitleSize,
  truncateWeightedText,
} from '@/lib/social-card-theme'

const MONO_FONT = `'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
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

export function SocialCard({
  post,
  mode = 'share',
  qrDataUrl,
  cardRef,
  avatarSrc = '/avatar.png',
  badgeLabel,
  railHero,
  railCta,
  showDate = true,
  showLang = true,
}: {
  post: PostSummary
  mode?: SocialCardMode
  qrDataUrl?: string
  cardRef?: RefObject<HTMLDivElement | null>
  avatarSrc?: string
  badgeLabel?: string
  railHero?: string
  railCta?: string
  showDate?: boolean
  showLang?: boolean
}) {
  const tokens = SOCIAL_CARD_THEME
  const rawSummary = post.summary?.trim()
  const hasSummary = Boolean(rawSummary)
  const displayTitle = mode === 'og' ? truncateWeightedText(post.title, 62) : post.title
  const displaySummary = rawSummary
    ? (mode === 'og' ? truncateWeightedText(rawSummary, 118) : rawSummary)
    : undefined
  const titleSize = getSocialCardTitleSize(displayTitle, hasSummary)
  const dateLabel = formatPostDate(post.dateStr)

  const resolvedBadge = badgeLabel ?? `BLOG POST #${post.postId}`
  const resolvedRailHero = railHero ?? `#${post.postId}`
  const resolvedRailCta = railCta ?? 'READ ARTICLE ↗'

  const clampThreeLines: CSSProperties = mode === 'share'
    ? {
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }
    : {}

  return (
    <div
      ref={cardRef}
      style={{
        width: SOCIAL_CARD_WIDTH,
        height: SOCIAL_CARD_HEIGHT,
        padding: 36,
        boxSizing: 'border-box',
        position: 'relative',
        display: 'flex',
        backgroundColor: tokens.canvasBg,
        fontFamily: DISPLAY_FONT,
        color: tokens.sheetText,
      }}
    >
      <svg
        width={SOCIAL_CARD_WIDTH}
        height={SOCIAL_CARD_HEIGHT}
        viewBox={`0 0 ${SOCIAL_CARD_WIDTH} ${SOCIAL_CARD_HEIGHT}`}
        style={{ position: 'absolute', top: 0, left: 0 }}
        aria-hidden="true"
      >
        <defs>
          <pattern id="social-card-dots" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="12" cy="12" r="2" fill={tokens.dotColor} />
          </pattern>
        </defs>
        <rect width={SOCIAL_CARD_WIDTH} height={SOCIAL_CARD_HEIGHT} fill="url(#social-card-dots)" />
      </svg>

      <div
        style={{
          flex: 1,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: tokens.sheetBg,
          border: `5px solid ${tokens.border}`,
          borderRadius: 14,
          boxShadow: `12px 12px 0px 0px ${tokens.shadow}`,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: 62,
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
            <span style={{ width: 14, height: 14, borderRadius: 9999, backgroundColor: '#05E17A', border: `2.5px solid ${tokens.border}`, display: 'flex' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {showDate && (
              <span style={{ display: 'flex', padding: '4px 10px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: '#FFFFFF', color: '#000000', fontSize: 13, fontWeight: 700 }}>
                {dateLabel}
              </span>
            )}
            {post.duration && (
              <span style={{ display: 'flex', padding: '4px 10px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: '#FFFFFF', color: '#000000', fontSize: 13, fontWeight: 700 }}>
                {post.duration}
              </span>
            )}
            {showLang && (
              <span style={{ display: 'flex', padding: '4px 10px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: tokens.langBg, color: tokens.langText, fontSize: 13, fontWeight: 700 }}>
                {post.lang === 'zh' ? '中文' : 'EN'}
              </span>
            )}
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
          <div style={{ flex: 1, minWidth: 0, padding: '30px 36px 26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    display: 'flex',
                    padding: '5px 12px',
                    borderRadius: 6,
                    border: `2.5px solid ${tokens.border}`,
                    boxShadow: `3px 3px 0px 0px ${tokens.border}`,
                    backgroundColor: tokens.badgeBg,
                    color: tokens.badgeText,
                    fontFamily: MONO_FONT,
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                  }}
                >
                  {resolvedBadge}
                </span>

                <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z" fill={tokens.chromeBg} stroke={tokens.border} strokeWidth="2" />
                </svg>
              </div>

              <h2
                style={{
                  margin: 0,
                  fontSize: titleSize,
                  fontWeight: 900,
                  lineHeight: 1.15,
                  letterSpacing: '-0.025em',
                  color: tokens.sheetText,
                  ...clampThreeLines,
                }}
              >
                {displayTitle}
              </h2>

              {displaySummary
                ? (
                  <div style={{ display: 'flex', borderLeft: `6px solid ${tokens.accentBar}`, paddingLeft: 16 }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 20,
                        fontWeight: 500,
                        lineHeight: 1.5,
                        color: tokens.sheetMuted,
                        ...clampThreeLines,
                      }}
                    >
                      {displaySummary}
                    </p>
                  </div>
                  )
                : (
                  <div style={{ display: 'flex', fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, letterSpacing: '0.04em', color: tokens.sheetMuted }}>
                    READ THE FULL ARTICLE AT CHENTAO0717.CN
                  </div>
                  )}
            </div>

            <div style={{ borderTop: `3px solid ${tokens.border}`, paddingTop: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 60,
                    height: 60,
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
                    width={54}
                    height={54}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 22, fontWeight: 900, lineHeight: 1.1 }}>槑囿脑袋</span>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: tokens.sheetMuted }}>
                    @0x0717
                  </span>
                </div>
              </div>

              <span style={{ display: 'flex', padding: '6px 12px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: tokens.chromeBg, color: tokens.chromeText, fontFamily: MONO_FONT, fontSize: 13, fontWeight: 700, letterSpacing: '0.04em' }}>
                ASTRO × REACT
              </span>
            </div>
          </div>

          <div
            style={{
              width: 320,
              flexShrink: 0,
              position: 'relative',
              backgroundColor: tokens.railBg,
              color: tokens.railText,
              borderLeft: `4px dashed ${tokens.border}`,
              padding: '28px 26px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontFamily: MONO_FONT,
            }}
          >
            <span style={{ position: 'absolute', top: -13, left: -14, width: 24, height: 24, borderRadius: 9999, backgroundColor: tokens.chromeBg, border: `3px solid ${tokens.border}`, display: 'flex' }} />
            <span style={{ position: 'absolute', bottom: -13, left: -14, width: 24, height: 24, borderRadius: 9999, backgroundColor: tokens.canvasBg, border: `3px solid ${tokens.border}`, display: 'flex' }} />

            <span style={{ display: 'flex', padding: '6px 12px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: '#FFFFFF', color: '#000000', fontSize: 12, fontWeight: 700, letterSpacing: '0.06em' }}>
              {mode === 'share' ? 'BOARDING PASS' : 'OPEN GRAPH · 1200×630'}
            </span>

            {mode === 'share'
              ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                  <div style={{ padding: 12, backgroundColor: '#FFFFFF', border: `4px solid ${tokens.border}`, borderRadius: 10, boxShadow: `6px 6px 0px 0px ${tokens.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {qrDataUrl
                      ? (
                        <img
                          src={qrDataUrl}
                          alt={`QR code for https://chentao0717.cn/posts/${post.postId}`}
                          width={168}
                          height={168}
                          style={{ width: 168, height: 168, display: 'flex' }}
                        />
                        )
                      : (
                        <div style={{ display: 'flex', width: 168, height: 168, backgroundColor: '#F4F4F5' }} />
                        )}
                  </div>
                  <span style={{ display: 'flex', padding: '5px 12px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: tokens.badgeBg, color: tokens.badgeText, fontSize: 13, fontWeight: 700, letterSpacing: '0.06em' }}>
                    SCAN TO READ ↗
                  </span>
                </div>
                )
              : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                  <span style={{ display: 'flex', fontSize: 64, fontWeight: 900, lineHeight: 1, letterSpacing: '-0.04em', color: tokens.railText }}>
                    {resolvedRailHero}
                  </span>
                  <span style={{ display: 'flex', padding: '8px 16px', borderRadius: 8, border: `3px solid ${tokens.border}`, boxShadow: `4px 4px 0px 0px ${tokens.border}`, backgroundColor: '#000000', color: '#FFFFFF', fontSize: 14, fontWeight: 700, letterSpacing: '0.06em' }}>
                    {resolvedRailCta}
                  </span>
                </div>
                )}

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <svg width="240" height="34" viewBox="0 0 240 34" aria-hidden="true">
                {BARCODE_BARS.map(bar => (
                  <rect key={bar.x} x={bar.x} y={0} width={bar.w} height={34} fill={tokens.railText} />
                ))}
              </svg>
              <span style={{ display: 'flex', fontSize: 12, fontWeight: 700, letterSpacing: '0.1em' }}>
                CHENTAO0717.CN
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
