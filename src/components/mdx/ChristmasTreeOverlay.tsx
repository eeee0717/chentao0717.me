import type { CSSProperties } from 'react'
import './christmas-tree-overlay.css'

interface StrokePath {
  d: string
  stroke: string
  width: number
  delay: number
  dur: number
}

interface DotItem {
  cx: number
  cy: number
  r: number
  fill: string
  delay: number
}

const TIME_SCALE = 0.62

function scaleSec(seconds: number): string {
  return `${Number((seconds * TIME_SCALE).toFixed(3))}s`
}

function drawStyle(delay: number, dur: number): CSSProperties {
  return {
    '--draw-delay': scaleSec(delay),
    '--draw-dur': scaleSec(dur),
  } as CSSProperties
}

function fillStyle(delay: number, dur = 0.16): CSSProperties {
  return {
    '--fill-delay': scaleSec(delay),
    '--fill-dur': scaleSec(dur),
  } as CSSProperties
}

function popStyle(delay: number, dur = 0.2): CSSProperties {
  return {
    '--pop-delay': scaleSec(delay),
    '--pop-dur': scaleSec(dur),
  } as CSSProperties
}

const TREE_STROKES: StrokePath[] = [
  // Tier 1 (top, light sage green)
  {
    d: 'M 200 84 C 188 100 176 114 162 128 C 171 124 176 121 180 120 C 177 128 175 133 176 135 C 186 129 194 123 200 119',
    stroke: '#83CE87',
    width: 5.6,
    delay: 0.1,
    dur: 0.18,
  },
  {
    d: 'M 200 84 C 213 100 225 113 240 127 C 231 123 226 121 220 119 C 223 126 225 132 224 134 C 214 128 206 123 200 119',
    stroke: '#83CE87',
    width: 5.6,
    delay: 0.18,
    dur: 0.18,
  },
  // Tier 2 (medium meadow green)
  {
    d: 'M 176 124 C 162 142 148 158 134 174 C 146 170 153 166 158 164 C 154 173 151 179 151 181 C 163 175 174 168 182 162 C 180 170 179 175 180 177 C 190 169 197 164 202 160',
    stroke: '#6EC173',
    width: 5.8,
    delay: 0.27,
    dur: 0.2,
  },
  {
    d: 'M 224 124 C 238 142 252 158 267 173 C 254 169 246 165 240 163 C 245 172 248 178 249 180 C 236 174 224 168 216 162 C 219 170 220 174 219 176 C 210 169 205 164 202 160',
    stroke: '#6EC173',
    width: 5.8,
    delay: 0.36,
    dur: 0.2,
  },
  // Tier 3 (richer leaf green)
  {
    d: 'M 150 168 C 136 188 122 206 108 224 C 122 218 131 214 137 211 C 132 221 129 228 129 230 C 144 221 157 212 166 205 C 163 215 161 221 161 224 C 175 215 187 207 195 201 C 193 210 192 215 193 217 C 200 212 204 208 206 205',
    stroke: '#59AD62',
    width: 6,
    delay: 0.45,
    dur: 0.22,
  },
  {
    d: 'M 248 168 C 263 188 278 206 293 223 C 279 217 269 213 263 210 C 268 220 272 227 272 229 C 256 220 242 212 232 205 C 235 214 237 220 237 223 C 223 214 213 208 206 205',
    stroke: '#59AD62',
    width: 6,
    delay: 0.54,
    dur: 0.22,
  },
  // Tier 4 (deep pine green)
  {
    d: 'M 126 216 C 112 235 98 252 84 268 C 99 261 110 257 117 254 C 112 264 110 270 110 272 C 127 262 142 252 152 246 C 149 256 148 262 149 264 C 163 255 176 247 186 241 C 184 252 184 258 186 260 C 196 253 203 247 208 243',
    stroke: '#479654',
    width: 6.2,
    delay: 0.63,
    dur: 0.22,
  },
  {
    d: 'M 272 216 C 286 235 301 251 316 267 C 301 261 290 257 282 254 C 287 264 289 270 289 272 C 272 262 257 252 247 246 C 250 256 251 262 250 264 C 236 255 224 247 215 241 C 216 251 215 257 213 259 C 209 253 208 247 208 243',
    stroke: '#479654',
    width: 6.2,
    delay: 0.72,
    dur: 0.2,
  },
  // Small sketchy inner pine needle flicks
  { d: 'M 192 108 L 186 118', stroke: '#83CE87', width: 4.2, delay: 0.32, dur: 0.08 },
  { d: 'M 209 107 L 214 117', stroke: '#83CE87', width: 4.2, delay: 0.36, dur: 0.08 },
  { d: 'M 176 149 L 171 160', stroke: '#6EC173', width: 4.5, delay: 0.48, dur: 0.08 },
  { d: 'M 201 144 L 200 155', stroke: '#6EC173', width: 4.5, delay: 0.52, dur: 0.08 },
  { d: 'M 226 148 L 231 159', stroke: '#6EC173', width: 4.5, delay: 0.56, dur: 0.08 },
  { d: 'M 170 192 L 166 203', stroke: '#59AD62', width: 4.8, delay: 0.64, dur: 0.08 },
  { d: 'M 204 185 L 205 196', stroke: '#59AD62', width: 4.8, delay: 0.68, dur: 0.08 },
  { d: 'M 232 191 L 236 202', stroke: '#59AD62', width: 4.8, delay: 0.72, dur: 0.08 },
  { d: 'M 155 234 L 152 245', stroke: '#479654', width: 5, delay: 0.76, dur: 0.08 },
  { d: 'M 218 228 L 222 238', stroke: '#479654', width: 5, delay: 0.79, dur: 0.08 },
  { d: 'M 250 233 L 254 244', stroke: '#479654', width: 5, delay: 0.82, dur: 0.08 },
]

const TRUNK_AND_GROUND_STROKES: StrokePath[] = [
  // Trunk
  { d: 'M 190 264 C 189 275 188 285 186 294', stroke: '#C08574', width: 5.4, delay: 0.78, dur: 0.12 },
  { d: 'M 210 264 C 211 275 212 285 214 294', stroke: '#C08574', width: 5.4, delay: 0.82, dur: 0.12 },
  { d: 'M 199 272 L 199 286', stroke: '#C08574', width: 4, delay: 0.86, dur: 0.08 },
  // Ground grass lines
  { d: 'M 130 296 C 148 295 162 296 178 296', stroke: '#71BE75', width: 5.4, delay: 0.84, dur: 0.1 },
  { d: 'M 190 296 C 204 295 216 296 229 296', stroke: '#71BE75', width: 5.4, delay: 0.88, dur: 0.1 },
  { d: 'M 239 296 C 252 295 262 296 272 296', stroke: '#71BE75', width: 5.4, delay: 0.91, dur: 0.08 },
  { d: 'M 160 288 L 160 295', stroke: '#71BE75', width: 4, delay: 0.92, dur: 0.08 },
  { d: 'M 244 289 L 246 295', stroke: '#71BE75', width: 4, delay: 0.94, dur: 0.08 },
]

const GARLAND_STROKES: StrokePath[] = [
  { d: 'M 168 128 C 186 144 214 146 236 132', stroke: '#EE7B74', width: 4.2, delay: 0.98, dur: 0.16 },
  { d: 'M 142 175 C 172 197 224 195 260 174', stroke: '#EE7B74', width: 4.2, delay: 1.06, dur: 0.16 },
  { d: 'M 118 224 C 162 249 234 247 282 222', stroke: '#EE7B74', width: 4.2, delay: 1.14, dur: 0.16 },
]

const ORNAMENTS: DotItem[] = [
  { cx: 186, cy: 136, r: 6, fill: '#FCD34D', delay: 1.08 },
  { cx: 215, cy: 141, r: 5.8, fill: '#7CB2E0', delay: 1.12 },
  { cx: 171, cy: 186, r: 6.2, fill: '#E05E5B', delay: 1.16 },
  { cx: 202, cy: 192, r: 6, fill: '#FCD34D', delay: 1.19 },
  { cx: 235, cy: 184, r: 6, fill: '#7CB2E0', delay: 1.23 },
  { cx: 149, cy: 234, r: 6.4, fill: '#FCD34D', delay: 1.26 },
  { cx: 188, cy: 242, r: 6.2, fill: '#7CB2E0', delay: 1.3 },
  { cx: 226, cy: 238, r: 6.4, fill: '#E05E5B', delay: 1.33 },
  { cx: 259, cy: 229, r: 6, fill: '#FCD34D', delay: 1.36 },
]

const SPARKLE_CENTERS: Array<{ x: number, y: number, delay: number }> = [
  { x: 142, y: 74, delay: 1.22 },
  { x: 276, y: 108, delay: 1.27 },
  { x: 96, y: 182, delay: 1.32 },
  { x: 306, y: 240, delay: 1.37 },
]

const CONFETTI_DOTS: DotItem[] = [
  { cx: 118, cy: 96, r: 2.8, fill: '#83CE87', delay: 1.24 },
  { cx: 158, cy: 98, r: 2.5, fill: '#FCD34D', delay: 1.26 },
  { cx: 250, cy: 84, r: 2.7, fill: '#83CE87', delay: 1.28 },
  { cx: 298, cy: 136, r: 2.9, fill: '#6EC173', delay: 1.3 },
  { cx: 282, cy: 158, r: 2.5, fill: '#FCD34D', delay: 1.31 },
  { cx: 92, cy: 132, r: 2.6, fill: '#71BE75', delay: 1.32 },
  { cx: 74, cy: 156, r: 2.8, fill: '#FCD34D', delay: 1.34 },
  { cx: 68, cy: 218, r: 2.7, fill: '#6EC173', delay: 1.35 },
  { cx: 88, cy: 242, r: 2.4, fill: '#FCD34D', delay: 1.36 },
  { cx: 326, cy: 186, r: 2.6, fill: '#71BE75', delay: 1.37 },
  { cx: 332, cy: 218, r: 2.8, fill: '#FCD34D', delay: 1.38 },
  { cx: 318, cy: 274, r: 2.6, fill: '#59AD62', delay: 1.39 },
  { cx: 108, cy: 286, r: 2.5, fill: '#6EC173', delay: 1.4 },
  { cx: 170, cy: 289, r: 2.6, fill: '#FCD34D', delay: 1.41 },
  { cx: 230, cy: 289, r: 2.6, fill: '#71BE75', delay: 1.42 },
  { cx: 288, cy: 286, r: 2.4, fill: '#FCD34D', delay: 1.43 },
]

const STAR_PATH = 'M 200 50 L 206.8 63.4 L 221.6 65.6 L 210.8 76.1 L 213.4 90.8 L 200 83.8 L 186.6 90.8 L 189.2 76.1 L 178.4 65.6 L 193.2 63.4 Z'

const SKY_STAR_MAIN = 'M 48 28 L 54.4 42.1 L 69.8 44.2 L 58.6 54.9 L 61.4 70.1 L 48 62.7 L 34.6 70.1 L 37.4 54.9 L 26.2 44.2 L 41.6 42.1 Z'
const SKY_STAR_SMALL = 'M 104 18 L 108.3 27.6 L 118.8 29 L 111.2 36.3 L 113.1 46.7 L 104 41.6 L 94.9 46.7 L 96.8 36.3 L 89.2 29 L 99.7 27.6 Z'

const SKY_STAR_DOTS: DotItem[] = [
  { cx: 22, cy: 92, r: 2.6, fill: '#FDE68A', delay: 1.28 },
  { cx: 72, cy: 18, r: 2.2, fill: '#FCD34D', delay: 1.35 },
  { cx: 118, cy: 66, r: 2.5, fill: '#FDE68A', delay: 1.42 },
]

/**
 * Hand-drawn marker Christmas tree overlay pinned to the bottom-right corner
 * paired with two playful stars in the upper-left corner as an independent layer
 * above a photo, using fast stroke-dashoffset drawing.
 */
export function ChristmasTreeOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none mix-blend-normal"
    >
      {/* Top-left hand-drawn stars */}
      <svg
        viewBox="0 0 140 140"
        className="absolute top-[5%] left-[5%] w-[24%] sm:w-[22%]"
      >
        <g
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: 'drop-shadow(0 1.5px 3px rgba(0, 0, 0, 0.5))' }}
        >
          {/* Main star (tilted -14deg) */}
          <g transform="rotate(-14 48 52)">
            <path
              d={SKY_STAR_MAIN}
              fill="#FCD34D"
              stroke="#FCD34D"
              strokeWidth={3.2}
              className="christmas-fill"
              style={fillStyle(1.1, 0.16)}
            />
            <path
              d={SKY_STAR_MAIN}
              pathLength={1}
              stroke="#FDE68A"
              strokeWidth={4.2}
              className="christmas-stroke"
              style={drawStyle(0.95, 0.22)}
            />
          </g>

          {/* Smaller companion star (tilted +12deg) */}
          <g transform="rotate(12 104 34)">
            <path
              d={SKY_STAR_SMALL}
              fill="#FCD34D"
              stroke="#FCD34D"
              strokeWidth={2.8}
              className="christmas-fill"
              style={fillStyle(1.24, 0.14)}
            />
            <path
              d={SKY_STAR_SMALL}
              pathLength={1}
              stroke="#FDE68A"
              strokeWidth={3.6}
              className="christmas-stroke"
              style={drawStyle(1.12, 0.18)}
            />
          </g>

          {/* Tiny 4-dot sparkle */}
          <g
            fill="#FCD34D"
            className="christmas-pop"
            style={popStyle(1.3, 0.18)}
          >
            <circle cx={90} cy={77.4} r={2.2} />
            <circle cx={90} cy={86.6} r={2.2} />
            <circle cx={85.4} cy={82} r={2.2} />
            <circle cx={94.6} cy={82} r={2.2} />
          </g>

          {/* Soft starlight dots */}
          {SKY_STAR_DOTS.map((d, i) => (
            <circle
              key={`sky-dot-${i}`}
              cx={d.cx}
              cy={d.cy}
              r={d.r}
              fill={d.fill}
              className="christmas-pop"
              style={popStyle(d.delay, 0.18)}
            />
          ))}
        </g>
      </svg>

      {/* Bottom-right tilted Christmas tree */}
      <svg
        viewBox="56 44 288 264"
        className="absolute right-[4%] bottom-[3.5%] w-[44%] rotate-[8deg] sm:w-[42%]"
      >
        <g
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: 'drop-shadow(0 1.5px 3px rgba(0, 0, 0, 0.5))' }}
        >
          {/* Layered pine tree boughs */}
          {TREE_STROKES.map((s, i) => (
            <path
              key={`tree-${i}`}
              d={s.d}
              pathLength={1}
              stroke={s.stroke}
              strokeWidth={s.width}
              className="christmas-stroke"
              style={drawStyle(s.delay, s.dur)}
            />
          ))}

          {/* Trunk & ground grass */}
          {TRUNK_AND_GROUND_STROKES.map((s, i) => (
            <path
              key={`ground-${i}`}
              d={s.d}
              pathLength={1}
              stroke={s.stroke}
              strokeWidth={s.width}
              className="christmas-stroke"
              style={drawStyle(s.delay, s.dur)}
            />
          ))}

          {/* Treetop golden star (outline then soft fill) */}
          <path
            d={STAR_PATH}
            fill="#FCD34D"
            stroke="#FCD34D"
            strokeWidth={3.6}
            className="christmas-fill"
            style={fillStyle(0.98, 0.16)}
          />
          <path
            d={STAR_PATH}
            pathLength={1}
            stroke="#FDE68A"
            strokeWidth={4.6}
            className="christmas-stroke"
            style={drawStyle(0.85, 0.2)}
          />

          {/* Coral garlands */}
          {GARLAND_STROKES.map((s, i) => (
            <path
              key={`garland-${i}`}
              d={s.d}
              pathLength={1}
              stroke={s.stroke}
              strokeWidth={s.width}
              className="christmas-stroke"
              style={drawStyle(s.delay, s.dur)}
            />
          ))}

          {/* Round ornaments */}
          {ORNAMENTS.map((o, i) => (
            <circle
              key={`orn-${i}`}
              cx={o.cx}
              cy={o.cy}
              r={o.r}
              fill={o.fill}
              className="christmas-pop"
              style={popStyle(o.delay, 0.2)}
            />
          ))}

          {/* Four-dot sparkles */}
          {SPARKLE_CENTERS.map((sp, i) => (
            <g
              key={`sparkle-${i}`}
              fill="#FCD34D"
              className="christmas-pop"
              style={popStyle(sp.delay, 0.18)}
            >
              <circle cx={sp.x} cy={sp.y - 4.4} r={2.2} />
              <circle cx={sp.x} cy={sp.y + 4.4} r={2.2} />
              <circle cx={sp.x - 4.4} cy={sp.y} r={2.2} />
              <circle cx={sp.x + 4.4} cy={sp.y} r={2.2} />
            </g>
          ))}

          {/* Scattered confetti dots */}
          {CONFETTI_DOTS.map((d, i) => (
            <circle
              key={`dot-${i}`}
              cx={d.cx}
              cy={d.cy}
              r={d.r}
              fill={d.fill}
              className="christmas-pop"
              style={popStyle(d.delay, 0.18)}
            />
          ))}
        </g>
      </svg>
    </div>
  )
}
