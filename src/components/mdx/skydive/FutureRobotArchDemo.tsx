import { useEffect, useState } from 'react'
import { InteractiveStage } from '@/components/mdx'

const S1_MODULES = [
  { label: '端到端 VLA', x: 174 },
  { label: 'Real2Sim2Real', x: 319 },
  { label: '传统控制', x: 464 },
]

function getReturnDot(p: number) {
  if (p < 0.68)
    return { x: 156 - (p / 0.68) * 90, y: 219 }
  return { x: 66, y: 219 - ((p - 0.68) / 0.32) * 43 }
}

export function FutureRobotArchDemo() {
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

  const returnDot = getReturnDot((tick * 0.45) % 1)
  const inDotP = (tick * 0.65) % 1
  const downDot1 = (tick * 0.85) % 1
  const downDot2 = (tick * 1.1) % 1

  return (
    <InteractiveStage surface="dot">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 640 264"
          className="block h-[264px] w-full min-w-[540px] select-none"
          role="img"
          aria-label="Agentic Robot Runtime 包裹三层架构示意图"
        >
          <defs>
            <marker
              id="robot-arrow"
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

          {/* Outer Agentic Robot Runtime Frame */}
          <rect
            x="144"
            y="14"
            width="482"
            height="236"
            rx="8"
            fill="var(--secondary-background)"
            stroke="var(--border)"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <text x="385" y="34" textAnchor="middle" fontSize={12} fontWeight="700" fill="var(--foreground)">
            Agentic Robot Runtime（多路对时 · 技能调度 · 独立验收 · 安全护栏）
          </text>

          {/* Left Sensors / Telemetry */}
          <rect x="18" y="52" width="104" height="52" rx="5" fill="var(--border)" />
          <rect
            x="14"
            y="48"
            width="104"
            height="52"
            rx="5"
            fill="var(--secondary-background)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <text x="66" y="70" textAnchor="middle" fontSize={12} fontWeight="700" fill="var(--foreground)">
            多路实时相机
          </text>
          <text x="66" y="89" textAnchor="middle" fontSize={12} fill="var(--foreground)" opacity="0.72">
            远端 / 头 / 双腕
          </text>

          <rect x="18" y="122" width="104" height="52" rx="5" fill="var(--border)" />
          <rect
            x="14"
            y="118"
            width="104"
            height="52"
            rx="5"
            fill="var(--secondary-background)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <text x="66" y="140" textAnchor="middle" fontSize={12} fontWeight="700" fill="var(--foreground)">
            设备遥测
          </text>
          <text x="66" y="159" textAnchor="middle" fontSize={12} fill="var(--foreground)" opacity="0.72">
            PLC / 传感
          </text>

          {/* Input Arrows -> System 2 */}
          <line
            x1="122"
            y1="66"
            x2="155"
            y2="66"
            stroke="var(--foreground)"
            strokeWidth="2"
            markerEnd="url(#robot-arrow)"
          />
          <path
            d="M 122 144 L 136 144 L 136 84 L 155 84"
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="2"
            markerEnd="url(#robot-arrow)"
          />
          <circle cx={124 + inDotP * 28} cy={66} r={4} fill="var(--chart-4)" stroke="var(--border)" strokeWidth="1.5" />

          {/* System 2 Card */}
          <rect x="164" y="52" width="446" height="52" rx="5" fill="var(--border)" />
          <rect
            x="160"
            y="48"
            width="446"
            height="52"
            rx="5"
            fill="var(--background)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <text x="174" y="70" fontSize={13} fontWeight="700" fill="var(--foreground)">
            System 2 · 流式 RUA（蒸馏小模型）
          </text>
          <rect x="498" y="54" width="96" height="20" rx="4" fill="var(--main)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="546" y="68" textAnchor="middle" fontSize={12} fontWeight="700" fill="var(--main-foreground)">
            Skydive 启发层
          </text>
          <text x="174" y="90" fontSize={12} fill="var(--foreground)" opacity="0.75">
            全局进度监控 · 遇障抢占 · 任务级 Verifier
          </text>

          {/* S2 -> S1 Arrow */}
          <line
            x1="383"
            y1="104"
            x2="383"
            y2="122"
            stroke="var(--foreground)"
            strokeWidth="2"
            markerEnd="url(#robot-arrow)"
          />
          <text x="394" y="116" fontSize={12} fontWeight="600" fill="var(--foreground)" opacity="0.78">
            Skill Contract
          </text>
          <circle cx={383} cy={106 + downDot1 * 13} r={3.5} fill="var(--main)" stroke="var(--border)" strokeWidth="1.2" />

          {/* System 1 Card (Pluggable) */}
          <rect
            x="160"
            y="126"
            width="446"
            height="52"
            rx="5"
            fill="var(--background)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <text x="174" y="143" fontSize={12} fontWeight="700" fill="var(--foreground)">
            System 1 · 可插拔操作层
          </text>
          {S1_MODULES.map(mod => (
            <g key={mod.label}>
              <rect
                x={mod.x}
                y={150}
                width={130}
                height={22}
                rx="4"
                fill="var(--secondary-background)"
                stroke="var(--border)"
                strokeWidth="1.5"
              />
              <text
                x={mod.x + 65}
                y={165}
                textAnchor="middle"
                fontSize={12}
                fontWeight="600"
                fill="var(--foreground)"
              >
                {mod.label}
              </text>
            </g>
          ))}

          {/* S1 -> S0 Arrow */}
          <line
            x1="383"
            y1="181"
            x2="383"
            y2="196"
            stroke="var(--foreground)"
            strokeWidth="2"
            markerEnd="url(#robot-arrow)"
          />
          <circle cx={383} cy={183 + downDot2 * 10} r={3.5} fill="var(--chart-2)" stroke="var(--border)" strokeWidth="1.2" />

          {/* System 0 Card */}
          <rect
            x="160"
            y="200"
            width="446"
            height="38"
            rx="5"
            fill="var(--background)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <text x="383" y="224" textAnchor="middle" fontSize={12} fontWeight="700" fill="var(--foreground)">
            System 0 · 1 kHz 底层运控（关节伺服 / 力控 / 急停保护）
          </text>

          {/* Physical Feedback Loop */}
          <path
            d="M 156 219 L 66 219 L 66 176"
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="2"
            strokeDasharray="4 3"
            markerEnd="url(#robot-arrow)"
          />
          <circle
            cx={returnDot.x}
            cy={returnDot.y}
            r={4}
            fill="var(--chart-5)"
            stroke="var(--border)"
            strokeWidth="1.5"
          />
          <text x="72" y="238" textAnchor="middle" fontSize={12} fontWeight="600" fill="var(--foreground)" opacity="0.78">
            物理执行反馈
          </text>
        </svg>
      </div>
    </InteractiveStage>
  )
}
