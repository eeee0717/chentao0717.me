import { useEffect, useState } from 'react'
import { InteractiveStage } from '@/components/mdx'

interface StreamingParadigmDemoProps {
  variant: 'interleaved' | 'multistream'
}

const INTERLEAVED_ITEMS = [
  { id: 'in1', label: 'In₁', kind: 'in' as const, x: 16, w: 82 },
  { id: 'out1', label: 'Out₁', kind: 'out' as const, x: 118, w: 74 },
  { id: 'in2', label: 'In₂', kind: 'in' as const, x: 212, w: 82 },
  { id: 'out2', label: 'Out₂', kind: 'out' as const, x: 314, w: 74 },
  { id: 'in3', label: 'In₃', kind: 'in' as const, x: 408, w: 82 },
  { id: 'out3', label: 'Out₃', kind: 'out' as const, x: 510, w: 74 },
]

const STREAM_COLS = ['t₁', 't₂', 't₃', 't₄']

export function StreamingParadigmDemo({ variant }: StreamingParadigmDemoProps) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setStep(prev => prev + 1)
    }, 1100)
    return () => clearInterval(timer)
  }, [])

  const isInterleaved = variant === 'interleaved'
  const activeInterleaved = step % INTERLEAVED_ITEMS.length
  const activeCol = step % STREAM_COLS.length
  const activeColX = 136 + activeCol * 124

  return (
    <InteractiveStage surface="dot">
      <div className="w-full overflow-x-auto">
        {isInterleaved && (
          <svg
            viewBox="0 0 640 124"
            className="block h-[124px] w-full min-w-[540px] select-none"
            role="img"
            aria-label="时间对齐交错单序列示意图"
          >
            <defs>
              <marker
                id="interleaved-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto"
              >
                <path d="M 1 2 L 8 5 L 1 8 z" fill="var(--foreground)" />
              </marker>
            </defs>

            <text x="16" y="22" fontSize={12} fontWeight="700" fill="var(--foreground)">
              单序列 Decoder-only · 输入输出交替排队（存在读写错拍）
            </text>

            {INTERLEAVED_ITEMS.map((item, idx) => {
              const isActive = idx === activeInterleaved
              const accent = item.kind === 'in' ? 'var(--chart-4)' : 'var(--chart-2)'
              const nextItem = INTERLEAVED_ITEMS[idx + 1]
              return (
                <g key={item.id}>
                  {nextItem && (
                    <line
                      x1={item.x + item.w + 2}
                      y1={60}
                      x2={nextItem.x - 4}
                      y2={60}
                      stroke="var(--foreground)"
                      strokeWidth="2"
                      markerEnd="url(#interleaved-arrow)"
                    />
                  )}
                  <rect x={item.x + 3} y={41} width={item.w} height={44} rx="5" fill="var(--border)" />
                  <rect
                    x={item.x}
                    y={38}
                    width={item.w}
                    height={44}
                    rx="5"
                    fill={isActive ? 'var(--main)' : 'var(--secondary-background)'}
                    stroke="var(--border)"
                    strokeWidth="2"
                  />
                  {!isActive && (
                    <rect
                      x={item.x + 1}
                      y={39}
                      width={item.w - 2}
                      height={4}
                      rx="2"
                      fill={accent}
                    />
                  )}
                  <text
                    x={item.x + item.w / 2}
                    y={66}
                    textAnchor="middle"
                    fontSize={13}
                    fontWeight="700"
                    fill={isActive ? 'var(--main-foreground)' : 'var(--foreground)'}
                  >
                    {item.label}
                  </text>
                </g>
              )
            })}

            <text x="16" y="109" fontSize={12} fill="var(--foreground)" opacity="0.72">
              同一时刻只能「读输入」或「写输出」，无法完全并行
            </text>
          </svg>
        )}

        {!isInterleaved && (
          <svg
            viewBox="0 0 640 166"
            className="block h-[166px] w-full min-w-[540px] select-none"
            role="img"
            aria-label="并行多流双轨全双工示意图"
          >
            {/* Left Track Labels */}
            <text x="16" y="42" fontSize={12} fontWeight="700" fill="var(--foreground)">
              输入流 (视/听)
            </text>
            <text x="16" y="89" fontSize={12} fontWeight="700" fill="var(--foreground)" opacity="0.78">
              共享主干
            </text>
            <text x="16" y="136" fontSize={12} fontWeight="700" fill="var(--foreground)">
              输出流 (Action)
            </text>

            {/* Active Synchronous Time Column Band */}
            <rect
              x={activeColX - 4}
              y={14}
              width={112}
              height={142}
              rx="6"
              fill="var(--main)"
              opacity="0.14"
            />

            {/* Shared Transformer Backbone Bar */}
            <rect
              x="136"
              y="70"
              width="476"
              height="30"
              rx="5"
              fill="var(--secondary-background)"
              stroke="var(--border)"
              strokeWidth="2"
            />
            <text x="374" y="89" textAnchor="middle" fontSize={12} fontWeight="700" fill="var(--foreground)">
              共享 Transformer 主干 + 统一时间轴
            </text>

            {/* Aligned Input & Output Streams */}
            {STREAM_COLS.map((col, idx) => {
              const x = 136 + idx * 124
              const isActive = idx === activeCol
              const subscript = idx + 1
              return (
                <g key={col}>
                  {/* Top Input Card */}
                  <rect
                    x={x}
                    y={20}
                    width={104}
                    height={36}
                    rx="5"
                    fill={isActive ? 'var(--main)' : 'var(--secondary-background)'}
                    stroke="var(--border)"
                    strokeWidth="2"
                  />
                  {!isActive && (
                    <rect x={x + 1} y={21} width={102} height={4} rx="2" fill="var(--chart-4)" />
                  )}
                  <text
                    x={x + 52}
                    y={43}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight="700"
                    fill={isActive ? 'var(--main-foreground)' : 'var(--foreground)'}
                  >
                    {`In_${subscript} (${col})`}
                  </text>

                  {/* Bottom Output Card */}
                  <rect
                    x={x}
                    y={114}
                    width={104}
                    height={36}
                    rx="5"
                    fill={isActive ? 'var(--main)' : 'var(--secondary-background)'}
                    stroke="var(--border)"
                    strokeWidth="2"
                  />
                  {!isActive && (
                    <rect x={x + 1} y={115} width={102} height={4} rx="2" fill="var(--chart-2)" />
                  )}
                  <text
                    x={x + 52}
                    y={137}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight="700"
                    fill={isActive ? 'var(--main-foreground)' : 'var(--foreground)'}
                  >
                    {`Out_${subscript} (${col})`}
                  </text>
                </g>
              )
            })}
          </svg>
        )}
      </div>
    </InteractiveStage>
  )
}
