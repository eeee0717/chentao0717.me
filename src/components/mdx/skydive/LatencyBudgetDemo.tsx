import { InteractiveStage } from '@/components/mdx'

const LEGACY_SEGMENTS = [
  { label: '图+HTTP', x: 16, w: 60, accent: 'var(--chart-4)' },
  { label: '全量 Prefill ~0.8s', x: 76, w: 152, accent: 'var(--chart-2)' },
  { label: 'CoT + JSON Decode ~1.8s', x: 228, w: 330, accent: 'var(--chart-3)' },
  { label: '风控', x: 558, w: 66, accent: 'var(--chart-5)' },
]

const SKYDIVE_SEGMENTS = [
  { label: 'WebRTC 上行 ~40ms', x: 16, w: 122, accent: 'var(--chart-4)', highlight: false },
  { label: '增量 Prefill ~55ms', x: 138, w: 167, accent: 'var(--chart-2)', highlight: false },
  { label: '原生 Action ~65ms', x: 305, w: 197, accent: 'var(--main)', highlight: true },
  { label: 'SCTP+执行 ~40ms', x: 502, w: 122, accent: 'var(--chart-5)', highlight: false },
]

export function LatencyBudgetDemo() {
  return (
    <InteractiveStage surface="dot">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 640 218"
          className="block h-[218px] w-full min-w-[540px] select-none"
          role="img"
          aria-label="传统 CUA 与 Skydive 延时预算对比图"
        >
          {/* Row 1: Legacy CUA (~3,200 ms) */}
          <text x="16" y="20" fontSize={12} fontWeight="700" fill="var(--foreground)">
            对话式 CUA / 截图轮询
          </text>
          <text x="624" y="20" textAnchor="end" fontSize={12} fontWeight="700" fill="var(--foreground)">
            ~3,200 ms
          </text>

          {LEGACY_SEGMENTS.map(seg => (
            <g key={seg.label}>
              <rect
                x={seg.x}
                y={28}
                width={seg.w}
                height={30}
                fill="var(--secondary-background)"
                stroke="var(--border)"
                strokeWidth="2"
              />
              <rect x={seg.x + 1} y={29} width={seg.w - 2} height={4} fill={seg.accent} />
              <text
                x={seg.x + seg.w / 2}
                y={49}
                textAnchor="middle"
                fontSize={12}
                fontWeight="600"
                fill="var(--foreground)"
              >
                {seg.label}
              </text>
            </g>
          ))}

          {/* Row 2: Skydive Proportional Bar (~200 ms) */}
          <text x="16" y="76" fontSize={12} fontWeight="700" fill="var(--foreground)">
            Skydive（Fastest 档）
          </text>
          <rect
            x="16"
            y="84"
            width="38"
            height="22"
            rx="3"
            fill="var(--main)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <text x="64" y="100" fontSize={12} fontWeight="700" fill="var(--foreground)">
            ~200 ms（压缩约 16×）
          </text>

          {/* Zoom Expansion Guide Lines */}
          <line
            x1="16"
            y1="108"
            x2="16"
            y2="134"
            stroke="var(--foreground)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            opacity="0.65"
          />
          <line
            x1="54"
            y1="108"
            x2="624"
            y2="134"
            stroke="var(--foreground)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            opacity="0.65"
          />

          {/* Expanded 200ms Budget Breakdown */}
          {SKYDIVE_SEGMENTS.map(seg => (
            <g key={seg.label}>
              <rect
                x={seg.x}
                y={136}
                width={seg.w}
                height={40}
                fill={seg.highlight ? 'var(--main)' : 'var(--secondary-background)'}
                stroke="var(--border)"
                strokeWidth="2"
              />
              {!seg.highlight && (
                <rect x={seg.x + 1} y={137} width={seg.w - 2} height={4} fill={seg.accent} />
              )}
              <text
                x={seg.x + seg.w / 2}
                y={161}
                textAnchor="middle"
                fontSize={12}
                fontWeight="700"
                fill={seg.highlight ? 'var(--main-foreground)' : 'var(--foreground)'}
              >
                {seg.label}
              </text>
            </g>
          ))}

          {/* Bypass Risk Control Bar */}
          <rect
            x="16"
            y="186"
            width="608"
            height="24"
            rx="5"
            fill="var(--secondary-background)"
            stroke="var(--border)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <text x="320" y="202" textAnchor="middle" fontSize={12} fontWeight="600" fill="var(--foreground)">
            旁路 Activation Probes 风控：并行检测，不阻塞主路径（~0 ms）
          </text>
        </svg>
      </div>
    </InteractiveStage>
  )
}
