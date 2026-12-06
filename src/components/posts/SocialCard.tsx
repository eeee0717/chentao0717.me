import type { CSSProperties, RefObject } from 'react'
import type { PostSummary } from '@/lib/post-types'
import { formatPostDate } from '@/lib/post-types'
import type {
  SocialCardMode,
  SocialCardTemplateId,
  SocialCardTheme,
  SocialCardThemeId,
} from '@/lib/social-card-theme'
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

interface TemplateProps {
  post: PostSummary
  tokens: SocialCardTheme
  mode: SocialCardMode
  qrDataUrl?: string
  cardRef?: RefObject<HTMLDivElement | null>
  titleSize: number
  dateLabel: string
  hasSummary: boolean
}

function QrImage({ postId, qrDataUrl, size }: { postId: string, qrDataUrl?: string, size: number }) {
  if (!qrDataUrl)
    return <div style={{ width: size, height: size, backgroundColor: '#F4F4F5' }} />

  return (
    <img
      src={qrDataUrl}
      alt={`QR code for https://chentao0717.cn/posts/${postId}`}
      width={size}
      height={size}
      style={{ width: size, height: size, display: 'block' }}
    />
  )
}

function AvatarImage({ size, borderColor, shadowColor }: { size: number, borderColor: string, shadowColor?: string }) {
  return (
    <img
      src="/avatar.png"
      alt="槑囿脑袋"
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        borderRadius: 8,
        border: `3px solid ${borderColor}`,
        ...(shadowColor ? { boxShadow: `4px 4px 0px 0px ${shadowColor}` } : {}),
        objectFit: 'cover',
        backgroundColor: '#FFFFFF',
        flexShrink: 0,
      }}
    />
  )
}

function TicketPoster({ post, tokens, mode, qrDataUrl, cardRef, titleSize, dateLabel, hasSummary }: TemplateProps) {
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
              <span style={{ width: 14, height: 14, borderRadius: 9999, backgroundColor: '#FF4D50', border: `2.5px solid ${tokens.border}`, display: 'block' }} />
              <span style={{ width: 14, height: 14, borderRadius: 9999, backgroundColor: '#FACC00', border: `2.5px solid ${tokens.border}`, display: 'block' }} />
              <span style={{ width: 14, height: 14, borderRadius: 9999, backgroundColor: '#05E17A', border: `2.5px solid ${tokens.border}`, display: 'block' }} />
            </div>
            <span style={{ fontSize: 15, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              CHENTAO0717.CN // ISSUE #
              {post.postId}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ padding: '4px 10px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: '#FFFFFF', color: '#000000', fontSize: 13, fontWeight: 800 }}>
              {dateLabel}
            </span>
            {post.duration && (
              <span style={{ padding: '4px 10px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: '#FFFFFF', color: '#000000', fontSize: 13, fontWeight: 800 }}>
                {post.duration}
              </span>
            )}
            <span style={{ padding: '4px 10px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: tokens.langBg, color: tokens.langText, fontSize: 13, fontWeight: 800 }}>
              {post.lang === 'zh' ? '中文' : 'EN'}
            </span>
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
          <div style={{ flex: 1, minWidth: 0, padding: '30px 36px 26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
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
                  <div style={{ display: 'flex', borderLeft: `6px solid ${tokens.accentBar}`, paddingLeft: 16 }}>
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
                  <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, letterSpacing: '0.04em', color: tokens.sheetMuted }}>
                    READ THE FULL ARTICLE AT CHENTAO0717.CN
                  </div>
                  )}
            </div>

            <div style={{ borderTop: `3px solid ${tokens.border}`, paddingTop: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <AvatarImage size={60} borderColor={tokens.border} shadowColor={tokens.border} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 22, fontWeight: 900, lineHeight: 1.1 }}>槑囿脑袋</span>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: tokens.sheetMuted }}>
                    @eeee0717 · chentao0717.cn
                  </span>
                </div>
              </div>

              <span style={{ padding: '6px 12px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: tokens.chromeBg, color: tokens.chromeText, fontFamily: MONO_FONT, fontSize: 13, fontWeight: 800, letterSpacing: '0.04em' }}>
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
            <span style={{ position: 'absolute', top: -13, left: -14, width: 24, height: 24, borderRadius: 9999, backgroundColor: tokens.chromeBg, border: `3px solid ${tokens.border}`, display: 'block' }} />
            <span style={{ position: 'absolute', bottom: -13, left: -14, width: 24, height: 24, borderRadius: 9999, backgroundColor: tokens.canvasBg, border: `3px solid ${tokens.border}`, display: 'block' }} />

            <span style={{ padding: '6px 12px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: '#FFFFFF', color: '#000000', fontSize: 12, fontWeight: 800, letterSpacing: '0.06em' }}>
              {mode === 'share' ? 'BOARDING // READ' : 'OPEN GRAPH // 1200×630'}
            </span>

            {mode === 'share'
              ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                  <div style={{ padding: 12, backgroundColor: '#FFFFFF', border: `4px solid ${tokens.border}`, borderRadius: 10, boxShadow: `6px 6px 0px 0px ${tokens.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <QrImage postId={post.postId} qrDataUrl={qrDataUrl} size={168} />
                  </div>
                  <span style={{ padding: '5px 12px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: tokens.badgeBg, color: tokens.badgeText, fontSize: 13, fontWeight: 800, letterSpacing: '0.06em' }}>
                    SCAN TO READ ↗
                  </span>
                </div>
                )
              : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontSize: 68, fontWeight: 900, lineHeight: 1, letterSpacing: '-0.04em', color: tokens.railText }}>
                    #
                    {post.postId}
                  </span>
                  <span style={{ padding: '8px 16px', borderRadius: 8, border: `3px solid ${tokens.border}`, boxShadow: `4px 4px 0px 0px ${tokens.border}`, backgroundColor: '#000000', color: '#FFFFFF', fontSize: 14, fontWeight: 800, letterSpacing: '0.06em' }}>
                    READ ARTICLE ↗
                  </span>
                </div>
                )}

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <svg width="240" height="34" viewBox="0 0 240 34" aria-hidden="true">
                {BARCODE_BARS.map(bar => (
                  <rect key={bar.x} x={bar.x} y={0} width={bar.w} height={34} fill={tokens.railText} />
                ))}
              </svg>
              <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.1em' }}>
                CHENTAO0717.CN
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ZinePoster({ post, tokens, mode, qrDataUrl, cardRef, titleSize, dateLabel, hasSummary }: TemplateProps) {
  const zineTitleSize = Math.min(64, titleSize + 4)
  const mastheadColor = tokens.id === 'acid' ? '#F8FAFC' : '#000000'
  const gridLineColor = tokens.id === 'acid' ? 'rgba(5, 225, 122, 0.14)' : 'rgba(0, 0, 0, 0.12)'

  return (
    <div
      ref={cardRef}
      style={{
        width: SOCIAL_CARD_WIDTH,
        height: SOCIAL_CARD_HEIGHT,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        border: `8px solid ${tokens.border}`,
        backgroundColor: tokens.canvasBg,
        backgroundImage: `linear-gradient(to right, ${gridLineColor} 1px, transparent 1px), linear-gradient(to bottom, ${gridLineColor} 1px, transparent 1px)`,
        backgroundSize: '32px 32px',
        fontFamily: DISPLAY_FONT,
        color: tokens.sheetText,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          flexShrink: 0,
          borderBottom: `5px solid ${tokens.border}`,
          padding: '16px 36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: MONO_FONT }}>
          <span style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-0.03em', color: mastheadColor }}>
            CHENTAO0717.CN
          </span>
          <span
            style={{
              padding: '5px 12px',
              borderRadius: 6,
              border: `3px solid ${tokens.border}`,
              boxShadow: `3px 3px 0px 0px ${tokens.border}`,
              backgroundColor: tokens.badgeBg,
              color: tokens.badgeText,
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: '0.06em',
            }}
          >
            ISSUE #
            {post.postId}
          </span>
        </div>

        <div
          style={{
            transform: 'rotate(-2deg)',
            padding: '7px 16px',
            borderRadius: 6,
            border: `3px solid ${tokens.border}`,
            boxShadow: `4px 4px 0px 0px ${tokens.border}`,
            backgroundColor: tokens.chromeBg,
            color: tokens.chromeText,
            fontFamily: MONO_FONT,
            fontSize: 13,
            fontWeight: 900,
            letterSpacing: '0.06em',
          }}
        >
          NEW POST ★
          {' '}
          {dateLabel}
          {post.duration ? ` · ${post.duration}` : ''}
        </div>
      </div>

      <div
        style={{
          flex: 1,
          minHeight: 0,
          position: 'relative',
          padding: '24px 36px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: 26,
            bottom: -14,
            fontFamily: MONO_FONT,
            fontSize: 186,
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: '-0.05em',
            color: mastheadColor,
            opacity: 0.14,
            pointerEvents: 'none',
          }}
        >
          #
          {post.postId}
        </div>

        <div
          style={{
            position: 'relative',
            backgroundColor: tokens.sheetBg,
            border: `5px solid ${tokens.border}`,
            borderRadius: 10,
            boxShadow: `10px 10px 0px 0px ${tokens.shadow}`,
            padding: '26px 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: MONO_FONT }}>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 4,
                border: `2.5px solid ${tokens.border}`,
                backgroundColor: tokens.railBg,
                color: tokens.railText,
                fontSize: 12,
                fontWeight: 900,
                letterSpacing: '0.06em',
              }}
            >
              FEATURED ESSAY
            </span>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 4,
                border: `2.5px solid ${tokens.border}`,
                backgroundColor: tokens.langBg,
                color: tokens.langText,
                fontSize: 12,
                fontWeight: 900,
              }}
            >
              {post.lang === 'zh' ? '中文' : 'EN'}
            </span>
          </div>

          <h2
            style={{
              margin: 0,
              fontSize: zineTitleSize,
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: '-0.025em',
              color: tokens.sheetText,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {post.title}
          </h2>

          {hasSummary
            ? (
              <p
                style={{
                  margin: 0,
                  fontSize: 20,
                  lineHeight: 1.48,
                  color: tokens.sheetMuted,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {post.summary}
              </p>
              )
            : (
              <p style={{ margin: 0, fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: tokens.sheetMuted }}>
                READ FULL EDITION AT CHENTAO0717.CN/POSTS/
                {post.postId}
              </p>
              )}
        </div>
      </div>

      <div
        style={{
          height: 112,
          flexShrink: 0,
          backgroundColor: '#0B0D12',
          color: '#FFFFFF',
          borderTop: `5px solid ${tokens.border}`,
          padding: '0 36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <AvatarImage size={58} borderColor="#FFFFFF" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF' }}>槑囿脑袋</span>
              <span style={{ padding: '2px 8px', borderRadius: 4, backgroundColor: tokens.chromeBg, color: tokens.chromeText, fontFamily: MONO_FONT, fontSize: 12, fontWeight: 800 }}>
                {dateLabel}
              </span>
            </div>
            <span style={{ fontFamily: MONO_FONT, fontSize: 14, fontWeight: 700, color: '#A1A1AA' }}>
              @eeee0717 · chentao0717.cn/posts/
              {post.postId}
            </span>
          </div>
        </div>

        {mode === 'share'
          ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: MONO_FONT }}>
              <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.06em', color: '#FACC00' }}>
                SCAN TO READ ↗
              </span>
              <div style={{ padding: 5, backgroundColor: '#FFFFFF', border: '3px solid #FFFFFF', borderRadius: 6 }}>
                <QrImage postId={post.postId} qrDataUrl={qrDataUrl} size={76} />
              </div>
            </div>
            )
          : (
            <span
              style={{
                padding: '12px 22px',
                borderRadius: 6,
                border: `3px solid ${tokens.border}`,
                boxShadow: '4px 4px 0px 0px #FFFFFF',
                backgroundColor: tokens.railBg,
                color: '#000000',
                fontFamily: MONO_FONT,
                fontSize: 15,
                fontWeight: 900,
                letterSpacing: '0.06em',
              }}
            >
              READ ARTICLE ↗
            </span>
            )}
      </div>
    </div>
  )
}

function TerminalPoster({ post, tokens, mode, qrDataUrl, cardRef, titleSize, dateLabel, hasSummary }: TemplateProps) {
  const gutterLineStyle: CSSProperties = {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 14,
    fontFamily: MONO_FONT,
    fontSize: 14,
    color: '#9DA7B3',
    lineHeight: 1.5,
  }

  return (
    <div
      ref={cardRef}
      style={{
        width: SOCIAL_CARD_WIDTH,
        height: SOCIAL_CARD_HEIGHT,
        padding: 32,
        boxSizing: 'border-box',
        display: 'flex',
        backgroundColor: tokens.canvasBg,
        backgroundImage: `radial-gradient(circle, ${tokens.dotColor} 2px, transparent 2px)`,
        backgroundSize: '22px 22px',
        fontFamily: DISPLAY_FONT,
      }}
    >
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#0D1117',
          color: '#F8FAFC',
          border: `5px solid ${tokens.border}`,
          borderRadius: 12,
          boxShadow: `12px 12px 0px 0px ${tokens.shadow}`,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: 52,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 22px',
            backgroundColor: tokens.chromeBg,
            color: tokens.chromeText,
            borderBottom: `4px solid ${tokens.border}`,
            fontFamily: MONO_FONT,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{ width: 13, height: 13, borderRadius: 9999, backgroundColor: '#FF4D50', border: `2px solid ${tokens.border}`, display: 'block' }} />
              <span style={{ width: 13, height: 13, borderRadius: 9999, backgroundColor: '#FACC00', border: `2px solid ${tokens.border}`, display: 'block' }} />
              <span style={{ width: 13, height: 13, borderRadius: 9999, backgroundColor: '#05E17A', border: `2px solid ${tokens.border}`, display: 'block' }} />
            </div>
            <span style={{ fontSize: 14, fontWeight: 900 }}>
              ~/posts/
              {post.postId}
              .md — nvim
            </span>
          </div>

          <span style={{ padding: '4px 10px', borderRadius: 5, border: `2px solid ${tokens.border}`, backgroundColor: '#0D1117', color: '#05E17A', fontSize: 12, fontWeight: 800 }}>
            200 OK ·
            {' '}
            {post.lang === 'zh' ? 'ZH' : 'EN'}
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', padding: '26px 32px', gap: 28 }}>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: MONO_FONT, fontSize: 15 }}>
                <span style={{ color: '#05E17A', fontWeight: 800 }}>
                  $ cat ./posts/
                  {post.postId}
                  .md
                </span>
                <span style={{ color: '#6E7681', fontWeight: 700 }}>
                  #
                  {' '}
                  {dateLabel}
                  {post.duration ? ` · ${post.duration}` : ''}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'stretch', gap: 18 }}>
                <span style={{ width: 7, flexShrink: 0, borderRadius: 3, backgroundColor: '#05E17A' }} />
                <h2
                  style={{
                    margin: 0,
                    fontSize: titleSize,
                    fontWeight: 900,
                    lineHeight: 1.15,
                    letterSpacing: '-0.02em',
                    color: '#FFFFFF',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {post.title}
                </h2>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, backgroundColor: '#161B22', border: '2px solid #30363D', borderRadius: 8, padding: '14px 18px' }}>
              <div style={gutterLineStyle}>
                <span style={{ color: '#FACC00', fontWeight: 800, flexShrink: 0 }}>01</span>
                <span style={{ color: '#5294FF', fontWeight: 800, flexShrink: 0 }}>SUMMARY:</span>
                <span
                  style={{
                    color: '#E6EDF3',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {hasSummary ? post.summary : `Article #${post.postId} published by @eeee0717`}
                </span>
              </div>
              <div style={gutterLineStyle}>
                <span style={{ color: '#FACC00', fontWeight: 800, flexShrink: 0 }}>02</span>
                <span style={{ color: '#05E17A', fontWeight: 800, flexShrink: 0 }}>URL:</span>
                <span style={{ color: '#C9D1D9' }}>
                  https://chentao0717.cn/posts/
                  {post.postId}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              width: 248,
              flexShrink: 0,
              borderLeft: '2px dashed #30363D',
              paddingLeft: 26,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              fontFamily: MONO_FONT,
            }}
          >
            {mode === 'share'
              ? (
                <>
                  <div style={{ padding: 10, backgroundColor: '#FFFFFF', border: '4px solid #05E17A', borderRadius: 8, boxShadow: '6px 6px 0px 0px #000000' }}>
                    <QrImage postId={post.postId} qrDataUrl={qrDataUrl} size={164} />
                  </div>
                  <span style={{ padding: '5px 12px', borderRadius: 5, backgroundColor: '#161B22', border: '2px solid #05E17A', color: '#05E17A', fontSize: 13, fontWeight: 800 }}>
                    $ scan --open
                  </span>
                </>
                )
              : (
                <>
                  <AvatarImage size={88} borderColor="#05E17A" shadowColor="#000000" />
                  <span style={{ fontSize: 44, fontWeight: 900, lineHeight: 1, color: '#FACC00' }}>
                    #
                    {post.postId}
                  </span>
                  <span style={{ padding: '7px 14px', borderRadius: 6, backgroundColor: '#05E17A', border: '2.5px solid #000000', color: '#000000', fontSize: 13, fontWeight: 900 }}>
                    READ_POST()
                  </span>
                </>
                )}
          </div>
        </div>

        <div
          style={{
            height: 46,
            flexShrink: 0,
            borderTop: `4px solid ${tokens.border}`,
            backgroundColor: '#161B22',
            display: 'flex',
            alignItems: 'stretch',
            justifyContent: 'space-between',
            fontFamily: MONO_FONT,
            fontSize: 13,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'stretch' }}>
            <span style={{ display: 'flex', alignItems: 'center', padding: '0 18px', backgroundColor: '#05E17A', color: '#000000', fontWeight: 900, letterSpacing: '0.06em' }}>
              NORMAL
            </span>
            <span style={{ display: 'flex', alignItems: 'center', padding: '0 18px', backgroundColor: '#5294FF', color: '#000000', fontWeight: 800 }}>
              槑囿脑袋
            </span>
            <span style={{ display: 'flex', alignItems: 'center', padding: '0 18px', color: '#C9D1D9', fontWeight: 700 }}>
              chentao0717.cn/posts/
              {post.postId}
            </span>
          </div>

          <span style={{ display: 'flex', alignItems: 'center', padding: '0 20px', backgroundColor: '#FACC00', color: '#000000', fontWeight: 900 }}>
            UTF-8 ·
            {' '}
            {dateLabel}
          </span>
        </div>
      </div>
    </div>
  )
}

function SplitPoster({ post, tokens, mode, qrDataUrl, cardRef, titleSize, dateLabel, hasSummary }: TemplateProps) {
  return (
    <div
      ref={cardRef}
      style={{
        width: SOCIAL_CARD_WIDTH,
        height: SOCIAL_CARD_HEIGHT,
        boxSizing: 'border-box',
        display: 'flex',
        border: `6px solid ${tokens.border}`,
        backgroundColor: tokens.sheetBg,
        color: tokens.sheetText,
        fontFamily: DISPLAY_FONT,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          flex: '0 0 62%',
          minWidth: 0,
          backgroundColor: tokens.sheetBg,
          color: tokens.sheetText,
          padding: '36px 40px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: MONO_FONT }}>
            <span
              style={{
                padding: '5px 12px',
                borderRadius: 6,
                border: `3px solid ${tokens.border}`,
                boxShadow: `3px 3px 0px 0px ${tokens.border}`,
                backgroundColor: tokens.chromeBg,
                color: tokens.chromeText,
                fontSize: 13,
                fontWeight: 900,
              }}
            >
              {dateLabel}
            </span>
            {post.duration && (
              <span style={{ padding: '5px 12px', borderRadius: 6, border: `3px solid ${tokens.border}`, backgroundColor: '#FFFFFF', color: '#000000', fontSize: 13, fontWeight: 800 }}>
                {post.duration}
              </span>
            )}
            <span style={{ padding: '5px 12px', borderRadius: 6, border: `3px solid ${tokens.border}`, backgroundColor: tokens.langBg, color: tokens.langText, fontSize: 13, fontWeight: 900 }}>
              {post.lang === 'zh' ? '中文' : 'EN'}
            </span>
          </div>

          <h2
            style={{
              margin: 0,
              fontSize: Math.min(62, titleSize + 2),
              fontWeight: 900,
              lineHeight: 1.14,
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
              <div style={{ display: 'flex', borderLeft: `6px solid ${tokens.accentBar}`, paddingLeft: 16 }}>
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
              <p style={{ margin: 0, fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: tokens.sheetMuted }}>
                NOTES &amp; ESSAYS ON SOFTWARE ENGINEERING
              </p>
              )}
        </div>

        <div style={{ borderTop: `3px solid ${tokens.border}`, paddingTop: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
          <AvatarImage size={56} borderColor={tokens.border} shadowColor={tokens.border} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 22, fontWeight: 900, lineHeight: 1.1 }}>槑囿脑袋</span>
            <span style={{ fontFamily: MONO_FONT, fontSize: 14, fontWeight: 700, color: tokens.sheetMuted }}>
              @eeee0717 · chentao0717.cn
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          flex: 1,
          backgroundColor: tokens.railBg,
          color: tokens.railText,
          borderLeft: `6px solid ${tokens.border}`,
          backgroundImage: 'radial-gradient(circle, rgba(0, 0, 0, 0.2) 2px, transparent 2px)',
          backgroundSize: '20px 20px',
          padding: '32px 28px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: MONO_FONT,
        }}
      >
        <div
          style={{
            transform: 'rotate(2deg)',
            padding: '7px 14px',
            borderRadius: 6,
            border: `3px solid ${tokens.border}`,
            boxShadow: `4px 4px 0px 0px ${tokens.border}`,
            backgroundColor: tokens.chromeBg,
            color: tokens.chromeText,
            fontSize: 13,
            fontWeight: 900,
            letterSpacing: '0.06em',
          }}
        >
          ISSUE NO.
          {' '}
          {post.postId}
          {' '}
          ★
        </div>

        {mode === 'share'
          ? (
            <div
              style={{
                transform: 'rotate(-2deg)',
                backgroundColor: '#FFFFFF',
                color: '#000000',
                border: `4px solid ${tokens.border}`,
                borderRadius: 10,
                boxShadow: `8px 8px 0px 0px ${tokens.border}`,
                padding: '14px 14px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <QrImage postId={post.postId} qrDataUrl={qrDataUrl} size={184} />
              <span style={{ fontSize: 13, fontWeight: 900, letterSpacing: '0.06em' }}>
                SCAN TO READ ↗
              </span>
            </div>
            )
          : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
              <span style={{ fontSize: 82, fontWeight: 900, lineHeight: 1, letterSpacing: '-0.04em', color: tokens.railText }}>
                #
                {post.postId}
              </span>
              <span
                style={{
                  transform: 'rotate(-2deg)',
                  padding: '10px 18px',
                  borderRadius: 8,
                  border: `3px solid ${tokens.border}`,
                  boxShadow: '6px 6px 0px 0px #FFFFFF',
                  backgroundColor: '#000000',
                  color: '#FFFFFF',
                  fontSize: 14,
                  fontWeight: 900,
                  letterSpacing: '0.06em',
                }}
              >
                READ ON BLOG ↗
              </span>
            </div>
            )}

        <span style={{ padding: '6px 14px', borderRadius: 6, backgroundColor: '#000000', color: '#FFFFFF', fontSize: 13, fontWeight: 800, letterSpacing: '0.08em' }}>
          CHENTAO0717.CN
        </span>
      </div>
    </div>
  )
}

export function SocialCard({
  post,
  template = 'ticket',
  theme = 'electric',
  mode = 'share',
  qrDataUrl,
  cardRef,
}: {
  post: PostSummary
  template?: SocialCardTemplateId
  theme?: SocialCardThemeId
  mode?: SocialCardMode
  qrDataUrl?: string
  cardRef?: RefObject<HTMLDivElement | null>
}) {
  const tokens = SOCIAL_CARD_THEMES[theme]
  const hasSummary = Boolean(post.summary?.trim())
  const titleSize = getSocialCardTitleSize(post.title, hasSummary)
  const dateLabel = formatPostDate(post.dateStr)

  const sharedProps: TemplateProps = {
    post,
    tokens,
    mode,
    qrDataUrl,
    cardRef,
    titleSize,
    dateLabel,
    hasSummary,
  }

  switch (template) {
    case 'zine':
      return <ZinePoster {...sharedProps} />
    case 'terminal':
      return <TerminalPoster {...sharedProps} />
    case 'split':
      return <SplitPoster {...sharedProps} />
    default:
      return <TicketPoster {...sharedProps} />
  }
}
