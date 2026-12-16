import { useState } from 'react'
import { InteractiveStage } from '@/components/mdx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface ColData {
  tick: string
  input: string
  kv: string
  action: string
  isInterruptInput?: boolean
  isOverrideAction?: boolean
}

const INTERRUPT_COLS: ColData[] = [
  { tick: 't₁', input: '语音「搜英伟达」', kv: 'K₁V₁ 搜英伟达', action: '点搜索框' },
  { tick: 't₂', input: '画面：输入中', kv: 'K₂V₂ 执行中', action: '键入「英伟」' },
  { tick: 't₃', input: '语音「改搜苹果」', kv: 'K₃V₃ 改搜苹果', action: '中止 + 清空', isInterruptInput: true, isOverrideAction: true },
  { tick: 't₄', input: '画面：输入苹果', kv: 'K₄V₄ 苹果', action: '键入「苹果」', isOverrideAction: true },
]

const NORMAL_COLS: ColData[] = [
  { tick: 't₁', input: '语音「搜英伟达」', kv: 'K₁V₁ 搜英伟达', action: '点搜索框' },
  { tick: 't₂', input: '画面：输入中', kv: 'K₂V₂ 执行中', action: '键入「英伟」' },
  { tick: 't₃', input: '画面：继续输入', kv: 'K₃V₃ 继续', action: '键入「达」' },
  { tick: 't₄', input: '画面：搜索结果', kv: 'K₄V₄ 完成', action: '回车搜索' },
]

export function PreemptionDemo() {
  const [interrupted, setInterrupted] = useState(true)
  const cols = interrupted ? INTERRUPT_COLS : NORMAL_COLS

  return (
    <InteractiveStage surface="dot">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="抢占场景切换">
            <Button
              type="button"
              size="xs"
              variant={interrupted ? 'default' : 'neutral'}
              onClick={() => setInterrupted(true)}
            >
              t₃ 语音打断（改搜苹果）
            </Button>
            <Button
              type="button"
              size="xs"
              variant={!interrupted ? 'default' : 'neutral'}
              onClick={() => setInterrupted(false)}
            >
              正常执行（搜英伟达）
            </Button>
          </div>

          <Badge className={interrupted ? 'bg-main font-mono text-main-foreground' : 'bg-secondary-background font-mono text-foreground'}>
            {interrupted ? '同一 KV Cache 动态纠偏' : '连续流式执行'}
          </Badge>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 640 202"
            className="block h-[202px] w-full min-w-[540px] select-none"
            role="img"
            aria-label="全双工流式抢占与 KV Cache 纠偏示意图"
          >
            <defs>
              <marker
                id="preempt-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto"
              >
                <path d="M 1 2 L 8 5 L 1 8 z" fill="var(--chart-3)" />
              </marker>
            </defs>

            {/* Left Track Labels */}
            <text x="14" y="47" fontSize={12} fontWeight="700" fill="var(--foreground)">
              音视频输入
            </text>
            <text x="14" y="107" fontSize={12} fontWeight="700" fill="var(--foreground)">
              KV Cache
            </text>
            <text x="14" y="171" fontSize={12} fontWeight="700" fill="var(--foreground)">
              Action 输出
            </text>

            {/* Continuous KV Cache Outer Frame */}
            <rect
              x="110"
              y="80"
              width="514"
              height="46"
              rx="6"
              fill="var(--secondary-background)"
              stroke="var(--border)"
              strokeWidth="2"
            />

            {/* 4 Time Columns */}
            {cols.map((col, idx) => {
              const x = 114 + idx * 128
              const w = 116
              const cx = x + w / 2
              return (
                <g key={col.tick}>
                  {/* Row 1: Audio/Video Input */}
                  <rect
                    x={x}
                    y={24}
                    width={w}
                    height={38}
                    rx="5"
                    fill="var(--secondary-background)"
                    stroke={col.isInterruptInput ? 'var(--chart-3)' : 'var(--border)'}
                    strokeWidth={col.isInterruptInput ? '2.5' : '2'}
                  />
                  <text
                    x={cx}
                    y={48}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight={col.isInterruptInput ? '700' : '600'}
                    fill={col.isInterruptInput ? 'var(--chart-3)' : 'var(--foreground)'}
                  >
                    {col.input}
                  </text>

                  {/* Row 2: KV Cache Slot */}
                  <rect
                    x={x + 2}
                    y={86}
                    width={w - 4}
                    height={34}
                    rx="4"
                    fill="var(--background)"
                    stroke={col.isInterruptInput ? 'var(--chart-3)' : 'var(--border)'}
                    strokeWidth={col.isInterruptInput ? '2' : '1.5'}
                  />
                  <text
                    x={cx}
                    y={107}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight="600"
                    fill="var(--foreground)"
                  >
                    {col.kv}
                  </text>

                  {/* Row 3: Action Output */}
                  {col.isOverrideAction && (
                    <rect x={x + 3} y={151} width={w} height={38} rx="5" fill="var(--border)" />
                  )}
                  <rect
                    x={x}
                    y={148}
                    width={w}
                    height={38}
                    rx="5"
                    fill={col.isOverrideAction ? 'var(--main)' : 'var(--secondary-background)'}
                    stroke="var(--border)"
                    strokeWidth="2"
                  />
                  <text
                    x={cx}
                    y={172}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight="700"
                    fill={col.isOverrideAction ? 'var(--main-foreground)' : 'var(--foreground)'}
                  >
                    {col.action}
                  </text>
                </g>
              )
            })}

            {/* Attention Convergence Lines in Interrupted Mode */}
            {interrupted && (
              <g>
                <path
                  d="M 172 121 Q 290 144 416 147"
                  fill="none"
                  stroke="var(--chart-3)"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  markerEnd="url(#preempt-arrow)"
                />
                <line
                  x1="428"
                  y1="121"
                  x2="428"
                  y2="144"
                  stroke="var(--chart-3)"
                  strokeWidth="2"
                  markerEnd="url(#preempt-arrow)"
                />
                <text
                  x="294"
                  y="141"
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight="700"
                  fill="var(--chart-3)"
                >
                  Attention 联合感知
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>
    </InteractiveStage>
  )
}
