import { useEffect, useState } from 'react'
import { InteractiveStage } from '@/components/mdx'

type LayerId = 's2' | 's1' | 's0'

export function EmbodiedHierarchyDemo() {
  const [activeLayer, setActiveLayer] = useState<LayerId>('s2')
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

  const isS2 = activeLayer === 's2'
  const isS1 = activeLayer === 's1'
  const isS0 = activeLayer === 's0'

  return (
    <InteractiveStage surface="dot">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 640 232"
          className="block h-[232px] w-full min-w-[540px] select-none"
          role="img"
          aria-label="具身智能 System 2 / System 1 / System 0 分层包裹与频率对比图"
        >
          {/* Layer S2 (Outermost) */}
          <g
            className="cursor-pointer"
            onClick={() => setActiveLayer('s2')}
            role="button"
            tabIndex={0}
            aria-label="查看 System 2"
          >
            <rect x="20" y="18" width="456" height="204" rx="8" fill="var(--border)" />
            <rect
              x="16"
              y="14"
              width="456"
              height="204"
              rx="8"
              fill={isS2 ? 'var(--main)' : 'var(--secondary-background)'}
              stroke="var(--border)"
              strokeWidth="2"
            />
            <text
              x="32"
              y="40"
              fontSize={13}
              fontWeight="700"
              fill={isS2 ? 'var(--main-foreground)' : 'var(--foreground)'}
            >
              System 2 · 慢思考（任务规划）
            </text>
            <text
              x="456"
              y="40"
              textAnchor="end"
              fontSize={12}
              fontWeight="600"
              fill={isS2 ? 'var(--main-foreground)' : 'var(--foreground)'}
            >
              1–10 Hz · VLM / LLM
            </text>
          </g>

          {/* Layer S1 (Middle) */}
          <g
            className="cursor-pointer"
            onClick={() => setActiveLayer('s1')}
            role="button"
            tabIndex={0}
            aria-label="查看 System 1"
          >
            <rect x="40" y="72" width="416" height="134" rx="7" fill="var(--border)" />
            <rect
              x="36"
              y="68"
              width="416"
              height="134"
              rx="7"
              fill={isS1 ? 'var(--main)' : 'var(--secondary-background)'}
              stroke="var(--border)"
              strokeWidth="2"
            />
            <text
              x="52"
              y="94"
              fontSize={13}
              fontWeight="700"
              fill={isS1 ? 'var(--main-foreground)' : 'var(--foreground)'}
            >
              System 1 · 快思考（VLA 策略）
            </text>
            <text
              x="436"
              y="94"
              textAnchor="end"
              fontSize={12}
              fontWeight="600"
              fill={isS1 ? 'var(--main-foreground)' : 'var(--foreground)'}
            >
              20–200 Hz · 端侧小模型
            </text>
          </g>

          {/* Layer S0 (Innermost) */}
          <g
            className="cursor-pointer"
            onClick={() => setActiveLayer('s0')}
            role="button"
            tabIndex={0}
            aria-label="查看 System 0"
          >
            <rect x="60" y="130" width="376" height="60" rx="6" fill="var(--border)" />
            <rect
              x="56"
              y="126"
              width="376"
              height="60"
              rx="6"
              fill={isS0 ? 'var(--main)' : 'var(--secondary-background)'}
              stroke="var(--border)"
              strokeWidth="2"
            />
            <text
              x="72"
              y="151"
              fontSize={13}
              fontWeight="700"
              fill={isS0 ? 'var(--main-foreground)' : 'var(--foreground)'}
            >
              System 0 · 肌肉记忆（底层运控）
            </text>
            <text
              x="416"
              y="151"
              textAnchor="end"
              fontSize={12}
              fontWeight="600"
              fill={isS0 ? 'var(--main-foreground)' : 'var(--foreground)'}
            >
              ~1 kHz
            </text>
            <text
              x="72"
              y="173"
              fontSize={12}
              fill={isS0 ? 'var(--main-foreground)' : 'var(--foreground)'}
              opacity="0.8"
            >
              WBC / MPC / 伺服电机
            </text>
          </g>

          {/* Right Frequency Pulse Tracks */}
          <text x="558" y="24" textAnchor="middle" fontSize={12} fontWeight="700" fill="var(--foreground)">
            控制节拍密度
          </text>

          {/* S2 Slow Track */}
          <line x1="496" y1="42" x2="620" y2="42" stroke="var(--border)" strokeWidth="2" opacity="0.45" />
          <circle
            cx={500 + ((tick * 0.35) % 1) * 116}
            cy={42}
            r={5}
            fill="var(--chart-4)"
            stroke="var(--border)"
            strokeWidth="1.5"
          />

          {/* S1 Medium-Fast Track */}
          <line x1="496" y1="96" x2="620" y2="96" stroke="var(--border)" strokeWidth="2" opacity="0.45" />
          {[0, 0.33, 0.66].map((offset) => {
            const p = (tick * 0.9 + offset) % 1
            return (
              <circle
                key={offset}
                cx={500 + p * 116}
                cy={96}
                r={4.5}
                fill="var(--chart-2)"
                stroke="var(--border)"
                strokeWidth="1.5"
              />
            )
          })}

          {/* S0 Ultra-Fast Track */}
          <line x1="496" y1="156" x2="620" y2="156" stroke="var(--border)" strokeWidth="2" opacity="0.45" />
          {[0, 0.2, 0.4, 0.6, 0.8].map((offset) => {
            const p = (tick * 2.0 + offset) % 1
            return (
              <circle
                key={offset}
                cx={500 + p * 116}
                cy={156}
                r={4}
                fill="var(--main)"
                stroke="var(--border)"
                strokeWidth="1.5"
              />
            )
          })}

          <text x="558" y="206" textAnchor="middle" fontSize={12} fill="var(--foreground)" opacity="0.72">
            频率递增 · 端侧下沉 ↓
          </text>
        </svg>
      </div>
    </InteractiveStage>
  )
}
