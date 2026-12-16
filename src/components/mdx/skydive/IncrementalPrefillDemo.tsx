import { useEffect, useState } from 'react'
import { InteractiveStage } from '@/components/mdx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface TickItem {
  short: string
  btnLabel: string
  kvLabel: string
  action: string
}

const TICKS: TickItem[] = [
  { short: 't₁', btnLabel: 't₁ 0ms', kvLabel: 'K₁V₁', action: '移动光标' },
  { short: 't₂', btnLabel: 't₂ 200ms', kvLabel: 'K₂V₂', action: '<WAIT>' },
  { short: 't₃', btnLabel: 't₃ 400ms', kvLabel: 'K₃V₃', action: '点击搜索框' },
  { short: 't₄', btnLabel: 't₄ 600ms', kvLabel: 'K₄V₄', action: '键入文本' },
]

export function IncrementalPrefillDemo() {
  const [tickIdx, setTickIdx] = useState(0)
  const [flowTick, setFlowTick] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setTickIdx(prev => (prev + 1) % TICKS.length)
    }, 1800)
    return () => clearInterval(timer)
  }, [tickIdx])

  useEffect(() => {
    let rafId = 0
    let last = performance.now()

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      setFlowTick(prev => prev + dt)
      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [])

  const current = TICKS[tickIdx]
  const flowPhase = (flowTick * 0.75) % 1

  return (
    <InteractiveStage surface="dot">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="时间片选择">
            {TICKS.map((item, idx) => (
              <Button
                key={item.short}
                type="button"
                size="xs"
                variant={tickIdx === idx ? 'default' : 'neutral'}
                onClick={() => setTickIdx(idx)}
              >
                {item.btnLabel}
              </Button>
            ))}
          </div>

          <Badge className="bg-secondary-background font-mono text-foreground">
            5Hz · 200ms / tick
          </Badge>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 640 164"
            className="block h-[164px] w-full min-w-[540px] select-none"
            role="img"
            aria-label="时间片与增量预填充流程图"
          >
            <defs>
              <marker
                id="prefill-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 1 2 L 8 5 L 1 8 z" fill="var(--foreground)" />
              </marker>
            </defs>

            {/* Left Card: Current Tick Input */}
            <rect x="20" y="54" width="116" height="64" rx="5" fill="var(--border)" />
            <rect
              x="16"
              y="50"
              width="116"
              height="64"
              rx="5"
              fill="var(--secondary-background)"
              stroke="var(--border)"
              strokeWidth="2"
            />
            <rect x="17" y="51" width="114" height="4" rx="2" fill="var(--chart-4)" />
            <text x="74" y="77" textAnchor="middle" fontSize={13} fontWeight="700" fill="var(--foreground)">
              {`${current.short} 音视频`}
            </text>
            <text x="74" y="99" textAnchor="middle" fontSize={12} fill="var(--foreground)" opacity="0.72">
              单拍 200ms
            </text>

            {/* Left -> Center Arrow: Incremental Prefill */}
            <line
              x1="136"
              y1="82"
              x2="212"
              y2="82"
              stroke="var(--foreground)"
              strokeWidth="2"
              markerEnd="url(#prefill-arrow)"
            />
            <text x="174" y="69" textAnchor="middle" fontSize={12} fontWeight="600" fill="var(--foreground)">
              增量 Prefill
            </text>
            <circle
              cx={140 + flowPhase * 66}
              cy={82}
              r={4.5}
              fill="var(--chart-4)"
              stroke="var(--border)"
              strokeWidth="1.5"
            />

            {/* Center Card: KV Cache */}
            <rect x="222" y="38" width="228" height="94" rx="6" fill="var(--border)" />
            <rect
              x="218"
              y="34"
              width="228"
              height="94"
              rx="6"
              fill="var(--background)"
              stroke="var(--border)"
              strokeWidth="2"
            />
            <text x="230" y="56" fontSize={12} fontWeight="700" fill="var(--foreground)">
              KV Cache
            </text>
            <text x="434" y="56" textAnchor="end" fontSize={12} fontWeight="600" fill="var(--foreground)" opacity="0.72">
              {tickIdx === 0 ? '首拍写入' : '历史复用'}
            </text>

            {/* 4 Symmetric Memory Slots */}
            {TICKS.map((item, idx) => {
              const slotX = 229 + idx * 53
              const isCurrent = idx === tickIdx
              const isPast = idx < tickIdx
              const isFuture = idx > tickIdx

              return (
                <g key={item.short} opacity={isFuture ? 0.45 : 1}>
                  <rect
                    x={slotX}
                    y={72}
                    width={47}
                    height={42}
                    rx="5"
                    fill={isCurrent ? 'var(--main)' : isPast ? 'var(--secondary-background)' : 'none'}
                    stroke="var(--border)"
                    strokeWidth={isCurrent ? '2' : '1.5'}
                    strokeDasharray={isFuture ? '4 3' : undefined}
                  />
                  <text
                    x={slotX + 23.5}
                    y={97}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight={isCurrent ? '700' : '600'}
                    fill={isCurrent ? 'var(--main-foreground)' : 'var(--foreground)'}
                  >
                    {isFuture ? '···' : item.kvLabel}
                  </text>
                </g>
              )
            })}

            {/* Dynamic Caption Below KV Cache */}
            <text x="332" y="150" textAnchor="middle" fontSize={12} fill="var(--foreground)" opacity="0.78">
              {tickIdx === 0
                ? '写入第 1 拍特征，供后续复用'
                : `复用前 ${tickIdx} 拍缓存，仅计算 ${current.kvLabel}`}
            </text>

            {/* Center -> Right Arrow: Decode */}
            <line
              x1="450"
              y1="82"
              x2="504"
              y2="82"
              stroke="var(--foreground)"
              strokeWidth="2"
              markerEnd="url(#prefill-arrow)"
            />
            <text x="477" y="69" textAnchor="middle" fontSize={12} fontWeight="600" fill="var(--foreground)">
              Decode
            </text>
            <circle
              cx={454 + flowPhase * 44}
              cy={82}
              r={4.5}
              fill="var(--main)"
              stroke="var(--border)"
              strokeWidth="1.5"
            />

            {/* Right Card: Action Token */}
            <rect x="514" y="54" width="112" height="64" rx="5" fill="var(--border)" />
            <rect
              x="510"
              y="50"
              width="112"
              height="64"
              rx="5"
              fill="var(--secondary-background)"
              stroke="var(--border)"
              strokeWidth="2"
            />
            <rect x="511" y="51" width="110" height="4" rx="2" fill="var(--chart-2)" />
            <text x="566" y="75" textAnchor="middle" fontSize={12} fill="var(--foreground)" opacity="0.72">
              Action Token
            </text>
            <text x="566" y="99" textAnchor="middle" fontSize={13} fontWeight="700" fill="var(--foreground)">
              {current.action}
            </text>
          </svg>
        </div>
      </div>
    </InteractiveStage>
  )
}
