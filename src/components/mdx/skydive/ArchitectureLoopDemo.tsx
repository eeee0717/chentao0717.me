import { useEffect, useState } from 'react'
import { InteractiveStage } from '@/components/mdx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

type ArchMode = 'skydive' | 'legacy'
type LegacyNodeId = 'shot' | 'vlm' | 'action' | 'judge' | 'result'

interface LegacyNode {
  id: Exclude<LegacyNodeId, 'judge'>
  label: string
  x: number
  w: number
}

interface LegacyLoopState {
  activeNode: LegacyNodeId | null
  dot: { x: number, y: number, color: string } | null
  branch: 'forward' | 'loop' | 'done'
}

const LEGACY_NODES: LegacyNode[] = [
  { id: 'shot', label: '截图', x: 16, w: 82 },
  { id: 'vlm', label: 'VLM', x: 136, w: 86 },
  { id: 'action', label: 'Action', x: 260, w: 88 },
  { id: 'result', label: '结果', x: 532, w: 86 },
]

function getFeedbackDot(p: number) {
  if (p < 0.08)
    return { x: 566, y: 72 - (p / 0.08) * 44 }
  if (p < 0.96)
    return { x: 566 - ((p - 0.08) / 0.88) * 504, y: 28 }
  return { x: 62, y: 28 + ((p - 0.96) / 0.04) * 20 }
}

function getLegacyLoopState(phase: number): LegacyLoopState {
  const cy = 122

  // Lap 1: 截图 -> VLM (long pause) -> Action -> 完成？ -> (否 · 重新截图循环) -> 截图
  if (phase < 0.06)
    return { activeNode: 'shot', dot: null, branch: 'forward' }
  if (phase < 0.10) {
    const p = (phase - 0.06) / 0.04
    return { activeNode: null, dot: { x: 104 + p * 26, y: cy, color: 'var(--chart-4)' }, branch: 'forward' }
  }
  if (phase < 0.24)
    return { activeNode: 'vlm', dot: null, branch: 'forward' }
  if (phase < 0.28) {
    const p = (phase - 0.24) / 0.04
    return { activeNode: null, dot: { x: 228 + p * 26, y: cy, color: 'var(--chart-2)' }, branch: 'forward' }
  }
  if (phase < 0.33)
    return { activeNode: 'action', dot: null, branch: 'forward' }
  if (phase < 0.37) {
    const p = (phase - 0.33) / 0.04
    return { activeNode: null, dot: { x: 354 + p * 24, y: cy, color: 'var(--chart-3)' }, branch: 'forward' }
  }
  if (phase < 0.42)
    return { activeNode: 'judge', dot: null, branch: 'loop' }
  if (phase < 0.45) {
    const p = (phase - 0.42) / 0.03
    return { activeNode: null, dot: { x: 430, y: 88 - p * 42, color: 'var(--chart-3)' }, branch: 'loop' }
  }
  if (phase < 0.53) {
    const p = (phase - 0.45) / 0.08
    return { activeNode: null, dot: { x: 430 - p * 373, y: 46, color: 'var(--chart-3)' }, branch: 'loop' }
  }
  if (phase < 0.56) {
    const p = (phase - 0.53) / 0.03
    return { activeNode: null, dot: { x: 57, y: 46 + p * 44, color: 'var(--chart-3)' }, branch: 'loop' }
  }

  // Lap 2: 截图 -> VLM (long pause) -> Action -> 完成？ -> (是) -> 结果
  if (phase < 0.61)
    return { activeNode: 'shot', dot: null, branch: 'forward' }
  if (phase < 0.65) {
    const p = (phase - 0.61) / 0.04
    return { activeNode: null, dot: { x: 104 + p * 26, y: cy, color: 'var(--chart-4)' }, branch: 'forward' }
  }
  if (phase < 0.77)
    return { activeNode: 'vlm', dot: null, branch: 'forward' }
  if (phase < 0.81) {
    const p = (phase - 0.77) / 0.04
    return { activeNode: null, dot: { x: 228 + p * 26, y: cy, color: 'var(--chart-2)' }, branch: 'forward' }
  }
  if (phase < 0.85)
    return { activeNode: 'action', dot: null, branch: 'forward' }
  if (phase < 0.88) {
    const p = (phase - 0.85) / 0.03
    return { activeNode: null, dot: { x: 354 + p * 24, y: cy, color: 'var(--main)' }, branch: 'forward' }
  }
  if (phase < 0.92)
    return { activeNode: 'judge', dot: null, branch: 'done' }
  if (phase < 0.96) {
    const p = (phase - 0.92) / 0.04
    return { activeNode: null, dot: { x: 480 + p * 46, y: cy, color: 'var(--main)' }, branch: 'done' }
  }
  return { activeNode: 'result', dot: null, branch: 'done' }
}

export function ArchitectureLoopDemo() {
  const [mode, setMode] = useState<ArchMode>('skydive')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let rafId = 0
    let last = performance.now()

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      setTick(prev => prev + dt)
      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [])

  const isSkydive = mode === 'skydive'
  const legacyState = getLegacyLoopState((tick * 0.14) % 1)
  const feedbackDot = getFeedbackDot((tick * 0.38) % 1)

  return (
    <InteractiveStage surface="dot">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2" role="group" aria-label="架构模式切换">
            <Button
              type="button"
              size="xs"
              variant={isSkydive ? 'default' : 'neutral'}
              onClick={() => setMode('skydive')}
            >
              Skydive
            </Button>
            <Button
              type="button"
              size="xs"
              variant={!isSkydive ? 'default' : 'neutral'}
              onClick={() => setMode('legacy')}
            >
              截图轮询
            </Button>
          </div>

          <Badge className={isSkydive ? 'bg-main font-mono text-main-foreground' : 'bg-secondary-background font-mono text-foreground'}>
            {isSkydive ? '300+ clicks/min · ~200 ms' : '10–12 actions/min · 秒级串行'}
          </Badge>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 640 218"
            className="block h-[218px] w-full min-w-[540px] select-none"
            role="img"
            aria-label={isSkydive ? 'Skydive 实时流式闭环图' : '传统截图轮询流程图'}
          >
            <defs>
              <marker
                id="skydive-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 1 2 L 8 5 L 1 8 z" fill="var(--foreground)" />
              </marker>
              <marker
                id="skydive-arrow-loop"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 1 2 L 8 5 L 1 8 z" fill="var(--chart-3)" />
              </marker>
            </defs>

            {isSkydive && (
              <>
                {/* Top Feedback Loop: Action -> 视频流 */}
                <text
                  x="314"
                  y="20"
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight="600"
                  fill="var(--foreground)"
                  opacity="0.82"
                >
                  操作即时改变画面 · 持续回流
                </text>
                <path
                  d="M 566 72 L 566 28 L 62 28 L 62 46"
                  fill="none"
                  stroke="var(--foreground)"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  markerEnd="url(#skydive-arrow)"
                />
                <circle
                  cx={feedbackDot.x}
                  cy={feedbackDot.y}
                  r={4}
                  fill="var(--chart-4)"
                  stroke="var(--border)"
                  strokeWidth="1.5"
                />

                {/* Left Column: Video + Audio Streams */}
                <rect x="20" y="56" width="92" height="40" rx="5" fill="var(--border)" />
                <rect
                  x="16"
                  y="52"
                  width="92"
                  height="40"
                  rx="5"
                  fill="var(--secondary-background)"
                  stroke="var(--border)"
                  strokeWidth="2"
                />
                <text x="62" y="77" textAnchor="middle" fontSize={13} fontWeight="700" fill="var(--foreground)">
                  视频流
                </text>

                <rect x="20" y="108" width="92" height="40" rx="5" fill="var(--border)" />
                <rect
                  x="16"
                  y="104"
                  width="92"
                  height="40"
                  rx="5"
                  fill="var(--secondary-background)"
                  stroke="var(--border)"
                  strokeWidth="2"
                />
                <text x="62" y="129" textAnchor="middle" fontSize={13} fontWeight="700" fill="var(--foreground)">
                  音频流
                </text>

                {/* Left -> Center Uplink: LiveKit WebRTC */}
                <line
                  x1="112"
                  y1="72"
                  x2="232"
                  y2="72"
                  stroke="var(--foreground)"
                  strokeWidth="2"
                  markerEnd="url(#skydive-arrow)"
                />
                <line
                  x1="112"
                  y1="124"
                  x2="232"
                  y2="124"
                  stroke="var(--foreground)"
                  strokeWidth="2"
                  markerEnd="url(#skydive-arrow)"
                />
                <rect
                  x="117"
                  y="87"
                  width="110"
                  height="22"
                  rx="5"
                  fill="var(--secondary-background)"
                  stroke="var(--border)"
                  strokeWidth="1.5"
                />
                <text x="172" y="102" textAnchor="middle" fontSize={12} fontWeight="600" fill="var(--foreground)">
                  LiveKit WebRTC
                </text>

                {/* Center Card: GPT-6.1 Terra */}
                <rect x="242" y="56" width="160" height="92" rx="5" fill="var(--border)" />
                <rect
                  x="238"
                  y="52"
                  width="160"
                  height="92"
                  rx="5"
                  fill="var(--secondary-background)"
                  stroke="var(--border)"
                  strokeWidth="2"
                />
                <text x="318" y="92" textAnchor="middle" fontSize={14} fontWeight="700" fill="var(--foreground)">
                  GPT-6.1 Terra
                </text>
                <text x="318" y="114" textAnchor="middle" fontSize={12} fill="var(--foreground)" opacity="0.72">
                  全双工多流自回归
                </text>

                {/* Center -> Right Downlink: SCTP */}
                <line
                  x1="402"
                  y1="98"
                  x2="508"
                  y2="98"
                  stroke="var(--foreground)"
                  strokeWidth="2"
                  markerEnd="url(#skydive-arrow)"
                />
                <rect
                  x="428"
                  y="66"
                  width="54"
                  height="22"
                  rx="5"
                  fill="var(--secondary-background)"
                  stroke="var(--border)"
                  strokeWidth="1.5"
                />
                <text x="455" y="81" textAnchor="middle" fontSize={12} fontWeight="600" fill="var(--foreground)">
                  SCTP
                </text>

                {/* Right Card: Action */}
                <rect x="518" y="76" width="104" height="52" rx="5" fill="var(--border)" />
                <rect
                  x="514"
                  y="72"
                  width="104"
                  height="52"
                  rx="5"
                  fill="var(--secondary-background)"
                  stroke="var(--border)"
                  strokeWidth="2"
                />
                <text x="566" y="95" textAnchor="middle" fontSize={14} fontWeight="700" fill="var(--foreground)">
                  Action
                </text>
                <text x="566" y="113" textAnchor="middle" fontSize={12} fill="var(--foreground)" opacity="0.72">
                  键鼠 / 语音
                </text>

                {/* Bottom Bypass Risk Control: GPT-6.1 Terra -> Activation Probes */}
                <line
                  x1="318"
                  y1="148"
                  x2="318"
                  y2="170"
                  stroke="var(--foreground)"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  markerEnd="url(#skydive-arrow)"
                />
                <text x="330" y="163" textAnchor="start" fontSize={12} fill="var(--foreground)" opacity="0.72">
                  旁路实时检测
                </text>
                <rect
                  x="216"
                  y="174"
                  width="204"
                  height="34"
                  rx="5"
                  fill="var(--secondary-background)"
                  stroke="var(--border)"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <text x="318" y="195" textAnchor="middle" fontSize={12} fontWeight="700" fill="var(--foreground)">
                  风控 · Activation Probes
                </text>

                {/* Animated Track Packets (strictly on tracks, never overlapping card text) */}
                {[0, 0.5].map((offset) => {
                  const p = (tick * 0.72 + offset) % 1
                  const vx = 116 + p * 110
                  const ax = 116 + ((p + 0.25) % 1) * 110
                  const cx = 406 + p * 96
                  return (
                    <g key={offset}>
                      <circle cx={vx} cy={72} r={4.5} fill="var(--chart-4)" stroke="var(--border)" strokeWidth="1.5" />
                      <circle cx={ax} cy={124} r={4.5} fill="var(--chart-5)" stroke="var(--border)" strokeWidth="1.5" />
                      <circle cx={cx} cy={98} r={4.5} fill="var(--main)" stroke="var(--border)" strokeWidth="1.5" />
                    </g>
                  )
                })}
                <circle
                  cx={318}
                  cy={150 + ((tick * 0.6) % 1) * 17}
                  r={4}
                  fill="var(--chart-2)"
                  stroke="var(--border)"
                  strokeWidth="1.5"
                />
              </>
            )}

            {!isSkydive && (
              <>
                {/* Top Feedback Loop: 完成？ -> 截图 */}
                <text
                  x="244"
                  y="34"
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight="600"
                  fill={legacyState.branch === 'loop' ? 'var(--chart-3)' : 'var(--foreground)'}
                >
                  否 · 重新截图循环
                </text>
                <path
                  d="M 430 88 L 430 46 L 57 46 L 57 92"
                  fill="none"
                  stroke={legacyState.branch === 'loop' ? 'var(--chart-3)' : 'var(--foreground)'}
                  strokeWidth={legacyState.branch === 'loop' ? '2.5' : '2'}
                  strokeDasharray={legacyState.branch === 'loop' ? 'none' : '4 3'}
                  markerEnd={legacyState.branch === 'loop' ? 'url(#skydive-arrow-loop)' : 'url(#skydive-arrow)'}
                />

                {/* Horizontal Pipeline Connectors */}
                <line x1="102" y1="122" x2="132" y2="122" stroke="var(--foreground)" strokeWidth="2" markerEnd="url(#skydive-arrow)" />
                <line x1="226" y1="122" x2="256" y2="122" stroke="var(--foreground)" strokeWidth="2" markerEnd="url(#skydive-arrow)" />
                <line x1="352" y1="122" x2="380" y2="122" stroke="var(--foreground)" strokeWidth="2" markerEnd="url(#skydive-arrow)" />
                <line x1="478" y1="122" x2="528" y2="122" stroke="var(--foreground)" strokeWidth="2" markerEnd="url(#skydive-arrow)" />
                <text
                  x="503"
                  y="111"
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight="600"
                  fill={legacyState.branch === 'done' ? 'var(--main)' : 'var(--foreground)'}
                >
                  是
                </text>

                {/* 4 Card Nodes */}
                {LEGACY_NODES.map((node) => {
                  const isActive = legacyState.activeNode === node.id
                  return (
                    <g key={node.id}>
                      <rect x={node.x + 4} y={102} width={node.w} height={48} rx="5" fill="var(--border)" />
                      <rect
                        x={node.x}
                        y={98}
                        width={node.w}
                        height={48}
                        rx="5"
                        fill={isActive ? 'var(--main)' : 'var(--secondary-background)'}
                        stroke="var(--border)"
                        strokeWidth="2"
                      />
                      <text
                        x={node.x + node.w / 2}
                        y={127}
                        textAnchor="middle"
                        fontSize={13}
                        fontWeight="700"
                        fill={isActive ? 'var(--main-foreground)' : 'var(--foreground)'}
                      >
                        {node.label}
                      </text>
                    </g>
                  )
                })}

                {/* VLM Bottleneck Note */}
                <text
                  x="179"
                  y="172"
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={legacyState.activeNode === 'vlm' ? '600' : '400'}
                  fill={legacyState.activeNode === 'vlm' ? 'var(--chart-2)' : 'var(--foreground)'}
                  opacity={legacyState.activeNode === 'vlm' ? 1 : 0.62}
                >
                  阻塞等待完整推理
                </text>

                {/* Decision Diamond: 完成？ */}
                <g>
                  <polygon
                    points="434,92 480,126 434,160 388,126"
                    fill="var(--border)"
                    stroke="var(--border)"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="430,88 476,122 430,156 384,122"
                    fill={legacyState.activeNode === 'judge' ? 'var(--main)' : 'var(--secondary-background)'}
                    stroke="var(--border)"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <text
                    x={430}
                    y={127}
                    textAnchor="middle"
                    fontSize={13}
                    fontWeight="700"
                    fill={legacyState.activeNode === 'judge' ? 'var(--main-foreground)' : 'var(--foreground)'}
                  >
                    完成？
                  </text>
                </g>

                {/* Single Serial Packet (only visible on connectors/loop, never over card text) */}
                {legacyState.dot && (
                  <g>
                    <circle
                      cx={legacyState.dot.x}
                      cy={legacyState.dot.y}
                      r={9}
                      fill={legacyState.dot.color}
                      opacity="0.28"
                    />
                    <circle
                      cx={legacyState.dot.x}
                      cy={legacyState.dot.y}
                      r={5}
                      fill={legacyState.dot.color}
                      stroke="var(--border)"
                      strokeWidth="1.5"
                    />
                  </g>
                )}
              </>
            )}
          </svg>
        </div>
      </div>
    </InteractiveStage>
  )
}
