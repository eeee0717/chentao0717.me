import type { RefObject } from 'react'
import type { PostSummary } from '@/lib/post-types'
import { formatPostDate } from '@/lib/post-types'
import type { SocialCardMode, SocialCardThemeId } from '@/lib/social-card-theme'
import {
  SOCIAL_CARD_HEIGHT,
  SOCIAL_CARD_THEMES,
  SOCIAL_CARD_WIDTH,
  getSocialCardTitleSize,
} from '@/lib/social-card-theme'

const MONO_FONT = `'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
const DISPLAY_FONT = `system-ui, -apple-system, 'PingFang SC', 'Noto Sans SC', sans-serif`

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
  theme = 'electric',
  mode = 'share',
  qrDataUrl,
  cardRef,
}: {
  post: PostSummary
  theme?: SocialCardThemeId
  mode?: SocialCardMode
  qrDataUrl?: string
  cardRef?: RefObject<HTMLDivElement | null>
}) {
  const tokens = SOCIAL_CARD_THEMES[theme]
  const hasSummary = Boolean(post.summary?.trim())
  const titleSize = getSocialCardTitleSize(post.title, hasSummary)
  const dateLabel = formatPostDate(post.dateStr)

  return (
    <div
      ref={cardRef}
      style={{
        width: SOCIAL_CARD_WIDTH,
        height: SOCIAL_CARD_HEIGHT,
        padding: 36,
        boxSizing: 'border-box',
        display: 'flex',
        backgroundColor: tokens.canvasBg,
        backgroundImage: `radial-gradient(circle, ${tokens.dotColor} 2px, transparent 2px)`,
        backgroundSize: '24px 24px',
        fontFamily: DISPLAY_FONT,
        color: tokens.sheetText,
      }}
    >
      <div
        style={{
          flex: 1,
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 9999,
                  backgroundColor: '#FF4D50',
                  border: `2.5px solid ${tokens.border}`,
                  display: 'block',
                }}
              />
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 9999,
                  backgroundColor: '#FACC00',
                  border: `2.5px solid ${tokens.border}`,
                  display: 'block',
                }}
              />
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 9999,
                  backgroundColor: '#05E17A',
                  border: `2.5px solid ${tokens.border}`,
                  display: 'block',
                }}
              />
            </div>
            <span
              style={{
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              CHENTAO0717.CN // ISSUE #
              {post.postId}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                border: `2.5px solid ${tokens.border}`,
                backgroundColor: '#FFFFFF',
                color: '#000000',
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              {dateLabel}
            </span>
            {post.duration && (
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: 6,
                  border: `2.5px solid ${tokens.border}`,
                  backgroundColor: '#FFFFFF',
                  color: '#000000',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                {post.duration}
              </span>
            )}
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                border: `2.5px solid ${tokens.border}`,
                backgroundColor: tokens.langBg,
                color: tokens.langText,
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              {post.lang === 'zh' ? '中文' : 'EN'}
            </span>
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              padding: '30px 36px 26px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    padding: '5px 12px',
                    borderRadius: 6,
                    border: `2.5px solid ${tokens.border}`,
                    boxShadow: `3px 3px 0px 0px ${tokens.border}`,
                    backgroundColor: tokens.badgeBg,
                    color: tokens.badgeText,
                    fontFamily: MONO_FONT,
                    fontSize: 13,
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                  }}
                >
                  BLOG POST // #
                  {post.postId}
                </span>

                <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z"
                    fill={tokens.chromeBg}
                    stroke={tokens.border}
                    strokeWidth="2"
                  />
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
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {post.title}
              </h2>

              {hasSummary
                ? (
                  <div
                    style={{
                      display: 'flex',
                      borderLeft: `6px solid ${tokens.accentBar}`,
                      paddingLeft: 16,
                    }}
                  >
                    <p
                      style={{
                        margin: 0,
                        fontSize: 20,
                        lineHeight: 1.5,
                        color: tokens.sheetMuted,
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {post.summary}
                    </p>
                  </div>
                  )
                : (
                  <div
                    style={{
                      fontFamily: MONO_FONT,
                      fontSize: 16,
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                      color: tokens.sheetMuted,
                    }}
                  >
                    READ THE FULL ARTICLE AT CHENTAO0717.CN
                  </div>
                  )}
            </div>

            <div
              style={{
                borderTop: `3px solid ${tokens.border}`,
                paddingTop: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <img
                  src="/avatar.png"
                  alt="槑囿脑袋"
                  width={60}
                  height={60}
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 8,
                    border: `3px solid ${tokens.border}`,
                    boxShadow: `4px 4px 0px 0px ${tokens.border}`,
                    objectFit: 'cover',
                    backgroundColor: '#FFFFFF',
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 22, fontWeight: 900, lineHeight: 1.1 }}>
                    槑囿脑袋
                  </span>
                  <span
                    style={{
                      fontFamily: MONO_FONT,
                      fontSize: 15,
                      fontWeight: 700,
                      color: tokens.sheetMuted,
                    }}
                  >
                    @eeee0717 · chentao0717.cn
                  </span>
                </div>
              </div>

              <span
                style={{
                  padding: '6px 12px',
                  borderRadius: 6,
                  border: `2.5px solid ${tokens.border}`,
                  backgroundColor: tokens.chromeBg,
                  color: tokens.chromeText,
                  fontFamily: MONO_FONT,
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                }}
              >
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
            <span
              style={{
                position: 'absolute',
                top: -13,
                left: -14,
                width: 24,
                height: 24,
                borderRadius: 9999,
                backgroundColor: tokens.chromeBg,
                border: `3px solid ${tokens.border}`,
                display: 'block',
              }}
            />
            <span
              style={{
                position: 'absolute',
                bottom: -13,
                left: -14,
                width: 24,
                height: 24,
                borderRadius: 9999,
                backgroundColor: tokens.canvasBg,
                border: `3px solid ${tokens.border}`,
                display: 'block',
              }}
            />

            <span
              style={{
                padding: '6px 12px',
                borderRadius: 6,
                border: `2.5px solid ${tokens.border}`,
                backgroundColor: '#FFFFFF',
                color: '#000000',
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: '0.06em',
              }}
            >
              {mode === 'share' ? 'BOARDING // READ' : 'OPEN GRAPH // 1200×630'}
            </span>

            {mode === 'share'
              ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      padding: 12,
                      backgroundColor: '#FFFFFF',
                      border: `4px solid ${tokens.border}`,
                      borderRadius: 10,
                      boxShadow: `6px 6px 0px 0px ${tokens.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {qrDataUrl
                      ? (
                        <img
                          src={qrDataUrl}
                          alt={`QR code for https://chentao0717.cn/posts/${post.postId}`}
                          width={168}
                          height={168}
                          style={{ width: 168, height: 168, display: 'block' }}
                        />
                        )
                      : (
                        <div style={{ width: 168, height: 168, backgroundColor: '#F4F4F5' }} />
                        )}
                  </div>
                  <span
                    style={{
                      padding: '5px 12px',
                      borderRadius: 6,
                      border: `2.5px solid ${tokens.border}`,
                      backgroundColor: tokens.badgeBg,
                      color: tokens.badgeText,
                      fontSize: 13,
                      fontWeight: 800,
                      letterSpacing: '0.06em',
                    }}
                  >
                    SCAN TO READ ↗
                  </span>
                </div>
                )
              : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                  <span
                    style={{
                      fontSize: 68,
                      fontWeight: 900,
                      lineHeight: 1,
                      letterSpacing: '-0.04em',
                      color: tokens.railText,
                    }}
                  >
                    #
                    {post.postId}
                  </span>
                  <span
                    style={{
                      padding: '8px 16px',
                      borderRadius: 8,
                      border: `3px solid ${tokens.border}`,
                      boxShadow: `4px 4px 0px 0px ${tokens.border}`,
                      backgroundColor: '#000000',
                      color: '#FFFFFF',
                      fontSize: 14,
                      fontWeight: 800,
                      letterSpacing: '0.06em',
                    }}
                  >
                    READ ARTICLE ↗
                  </span>
                </div>
                )}

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <svg width="240" height="34" viewBox="0 0 240 34" aria-hidden="true">
                {BARCODE_BARS.map(bar => (
                  <rect
                    key={bar.x}
                    x={bar.x}
                    y={0}
                    width={bar.w}
                    height={34}
                    fill={tokens.railText}
                  />
                ))}
              </svg>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                }}
              >
                CHENTAO0717.CN
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
