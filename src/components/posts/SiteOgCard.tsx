import { OSS_PROJECTS } from '@/lib/home-types'
import {
  SOCIAL_CARD_HEIGHT,
  SOCIAL_CARD_THEME,
  SOCIAL_CARD_WIDTH,
} from '@/lib/social-card-theme'

const MONO_FONT = `'Geist Mono', 'Noto Sans SC', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
const DISPLAY_FONT = `'Noto Sans SC', system-ui, -apple-system, 'PingFang SC', sans-serif`

const STACK_ROWS: Array<{ key: string, value: string }> = [
  { key: 'languages', value: 'TypeScript · Rust · Go · C# · Python' },
  { key: 'framework', value: 'React · React Native · Electron' },
  { key: 'ai', value: 'Antigravity · Codex · Multica · Magpie' },
  { key: 'tools', value: 'Quiet.md · Neovim · Kitty · Tmux · Zed · VSCode' },
]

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

export interface SiteOgCollection {
  name: string
  coverDataUri?: string
  startDate?: string
  isInProgress: boolean
}

export interface SiteOgTrip {
  label: string
  code: string
  fromLabel?: string
  fromCode?: string
  coords?: string
  tripNumber: number
}

export function SiteOgCard({
  avatarSrc = '/avatar.png',
  projectIcons,
  currentCollection,
  latestTrip,
}: {
  avatarSrc?: string
  projectIcons?: Record<string, string>
  currentCollection?: SiteOgCollection
  latestTrip?: SiteOgTrip
}) {
  const tokens = SOCIAL_CARD_THEME
  const [cherryStudio, ...contribProjects] = OSS_PROJECTS
  const cherryIcon = projectIcons?.[cherryStudio.name] ?? cherryStudio.icon

  return (
    <div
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
          <pattern id="site-og-dots" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="12" cy="12" r="2" fill={tokens.dotColor} />
          </pattern>
        </defs>
        <rect width={SOCIAL_CARD_WIDTH} height={SOCIAL_CARD_HEIGHT} fill="url(#site-og-dots)" />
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
            <span style={{ width: 14, height: 14, borderRadius: 9999, backgroundColor: '#00DC82', border: `2.5px solid ${tokens.border}`, display: 'flex' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ display: 'flex', padding: '4px 10px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: '#FFFFFF', color: '#000000', fontSize: 13, fontWeight: 700, letterSpacing: '0.04em' }}>
              CHENTAO0717.CN
            </span>
            <span style={{ display: 'flex', padding: '4px 10px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: '#FFFFFF', color: '#000000', fontSize: 13, fontWeight: 700 }}>
              杭州
            </span>
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
          <div style={{ flex: 1, minWidth: 0, padding: '22px 32px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span
                style={{
                  display: 'flex',
                  fontSize: 40,
                  fontWeight: 900,
                  lineHeight: 1.15,
                  letterSpacing: '-0.025em',
                  color: tokens.sheetText,
                }}
              >
                Hello，我是槑囿脑袋。
              </span>
              <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z" fill={tokens.chromeBg} stroke={tokens.border} strokeWidth="2" />
              </svg>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    display: 'flex',
                    padding: '5px 11px',
                    borderRadius: 6,
                    border: `2.5px solid ${tokens.border}`,
                    boxShadow: `3px 3px 0px 0px ${tokens.border}`,
                    backgroundColor: '#00DC82',
                    color: '#000000',
                    fontFamily: MONO_FONT,
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  Core Developer
                </span>
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 7,
                    padding: '5px 11px',
                    borderRadius: 6,
                    border: `2.5px solid ${tokens.border}`,
                    backgroundColor: '#FFFFFF',
                    color: '#000000',
                    fontFamily: MONO_FONT,
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  {cherryIcon && (
                    <img
                      src={cherryIcon}
                      alt=""
                      width={18}
                      height={18}
                      style={{ width: 18, height: 18, borderRadius: 4, objectFit: 'cover', display: 'flex' }}
                    />
                  )}
                  <span>{cherryStudio.name}</span>
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span
                  style={{
                    display: 'flex',
                    padding: '5px 11px',
                    borderRadius: 6,
                    border: `2.5px solid ${tokens.border}`,
                    boxShadow: `3px 3px 0px 0px ${tokens.border}`,
                    backgroundColor: '#FACC00',
                    color: '#000000',
                    fontFamily: MONO_FONT,
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  Contributor
                </span>
                {contribProjects.map((project) => {
                  const iconSrc = projectIcons?.[project.name] ?? project.icon
                  return (
                    <span
                      key={project.name}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 7,
                        padding: '5px 11px',
                        borderRadius: 6,
                        border: `2.5px solid ${tokens.border}`,
                        backgroundColor: '#FFFFFF',
                        color: '#000000',
                        fontFamily: MONO_FONT,
                        fontSize: 14,
                        fontWeight: 700,
                      }}
                    >
                      {iconSrc && (
                        <img
                          src={iconSrc}
                          alt=""
                          width={18}
                          height={18}
                          style={{ width: 18, height: 18, borderRadius: 4, objectFit: 'cover', display: 'flex' }}
                        />
                      )}
                      <span>{project.name}</span>
                    </span>
                  )
                })}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                backgroundColor: '#14171F',
                border: `3px solid ${tokens.border}`,
                borderRadius: 10,
                boxShadow: `5px 5px 0px 0px ${tokens.border}`,
                padding: '12px 16px',
                fontFamily: MONO_FONT,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                <span style={{ display: 'flex', color: '#00DC82', fontSize: 13, fontWeight: 700 }}>
                  技术栈
                </span>
                <span style={{ display: 'flex', color: '#8B949E', fontSize: 12, fontWeight: 700 }}>
                  $ cat stack.ts
                </span>
              </div>

              {STACK_ROWS.map(row => (
                <div key={row.key} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, fontWeight: 700, lineHeight: 1.35 }}>
                  <span style={{ display: 'flex', width: 84, flexShrink: 0, color: '#D2A8FF' }}>
                    {row.key}
                  </span>
                  <span style={{ display: 'flex', color: '#E6EDF3' }}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: `3px solid ${tokens.border}`, paddingTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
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
                    width={50}
                    height={50}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span style={{ display: 'flex', fontSize: 21, fontWeight: 900, lineHeight: 1.1 }}>槑囿脑袋</span>
                  <span style={{ display: 'flex', fontFamily: MONO_FONT, fontSize: 14, fontWeight: 700, color: tokens.sheetMuted }}>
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
              padding: '20px 20px 18px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontFamily: MONO_FONT,
            }}
          >
            <span style={{ position: 'absolute', top: -13, left: -14, width: 24, height: 24, borderRadius: 9999, backgroundColor: tokens.chromeBg, border: `3px solid ${tokens.border}`, display: 'flex' }} />
            <span style={{ position: 'absolute', bottom: -13, left: -14, width: 24, height: 24, borderRadius: 9999, backgroundColor: tokens.canvasBg, border: `3px solid ${tokens.border}`, display: 'flex' }} />

            <span style={{ display: 'flex', padding: '5px 12px', borderRadius: 6, border: `2.5px solid ${tokens.border}`, backgroundColor: '#FFFFFF', color: '#000000', fontSize: 12, fontWeight: 700, letterSpacing: '0.06em' }}>
              生活切面
            </span>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {currentCollection && (
                <div
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'stretch',
                    gap: 12,
                    backgroundColor: tokens.sheetBg,
                    border: `3px solid ${tokens.border}`,
                    borderRadius: 10,
                    boxShadow: `5px 5px 0px 0px ${tokens.border}`,
                    padding: 12,
                  }}
                >
                  {currentCollection.coverDataUri && (
                    <img
                      src={currentCollection.coverDataUri}
                      alt={currentCollection.name}
                      width={64}
                      height={94}
                      style={{
                        width: 64,
                        height: 94,
                        borderRadius: 6,
                        border: `2.5px solid ${tokens.border}`,
                        objectFit: 'cover',
                        flexShrink: 0,
                        display: 'flex',
                      }}
                    />
                  )}
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '2px 0' }}>
                    <span style={{ alignSelf: 'flex-start', display: 'flex', padding: '3px 8px', borderRadius: 5, border: `2px solid ${tokens.border}`, backgroundColor: '#FACC00', color: '#000000', fontSize: 11, fontWeight: 700 }}>
                      {currentCollection.isInProgress ? '进行中' : '最近看过'}
                    </span>
                    <span style={{ display: 'flex', fontFamily: DISPLAY_FONT, fontSize: 18, fontWeight: 900, lineHeight: 1.25, color: '#000000' }}>
                      {currentCollection.name}
                    </span>
                    <span style={{ display: 'flex', fontSize: 12, fontWeight: 700, color: tokens.sheetMuted }}>
                      {currentCollection.startDate ? `始于 ${currentCollection.startDate}` : 'COLLECTIONS'}
                    </span>
                  </div>
                </div>
              )}

              {latestTrip && (
                <div
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    backgroundColor: tokens.sheetBg,
                    border: `3px solid ${tokens.border}`,
                    borderRadius: 10,
                    boxShadow: `5px 5px 0px 0px ${tokens.border}`,
                    padding: '12px 14px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', padding: '3px 8px', borderRadius: 5, border: `2px solid ${tokens.border}`, backgroundColor: '#00DC82', color: '#000000', fontSize: 11, fontWeight: 700 }}>
                      最近足迹
                    </span>
                    <span style={{ display: 'flex', fontSize: 11, fontWeight: 700, color: tokens.sheetMuted }}>
                      {`NO.${String(latestTrip.tripNumber).padStart(2, '0')}`}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingTop: 2, paddingBottom: 2 }}>
                    <span style={{ display: 'flex', fontSize: 22, fontWeight: 900, lineHeight: 1, color: '#000000' }}>
                      {latestTrip.fromCode ?? 'HGH'}
                    </span>
                    <span style={{ display: 'flex', flex: 1, height: 2, borderTop: '2px dashed #00000055' }} />
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
                    </svg>
                    <span style={{ display: 'flex', flex: 1, height: 2, borderTop: '2px dashed #00000055' }} />
                    <span style={{ display: 'flex', fontSize: 22, fontWeight: 900, lineHeight: 1, color: '#000000' }}>
                      {latestTrip.code}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '2px dashed #00000033', paddingTop: 6 }}>
                    <span style={{ display: 'flex', fontFamily: DISPLAY_FONT, fontSize: 13, fontWeight: 700, color: '#000000' }}>
                      {`${latestTrip.fromLabel ?? '杭州'} → ${latestTrip.label}`}
                    </span>
                    {latestTrip.coords && (
                      <span style={{ display: 'flex', fontSize: 10.5, fontWeight: 700, color: tokens.sheetMuted }}>
                        {latestTrip.coords}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <svg width="240" height="30" viewBox="0 0 240 34" aria-hidden="true">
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
