import type { MouseEvent } from 'react'
import { Moon, Rocket, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { getStoredTheme, toggleThemeWithTransition } from '@/logics'

export function StarterShowcase() {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    setIsDark(getStoredTheme())
  }, [])

  function handleToggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const nextDark = toggleThemeWithTransition(event.nativeEvent)
    setIsDark(nextDark)
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center p-6">
      <Card className="w-full bg-secondary-background">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Phase 0</Badge>
              <Badge variant="neutral">Astro + React 19</Badge>
              <Badge variant="neutral">Tailwind v4</Badge>
              <Badge variant="neutral">Cloudflare Hybrid</Badge>
            </div>
            <Button
              variant="neutral"
              size="icon"
              onClick={handleToggleTheme}
              aria-label="Toggle color theme"
              title="Toggle color theme"
            >
              {isDark ? <Sun /> : <Moon />}
            </Button>
          </div>
          <CardTitle className="mt-3 text-2xl">
            chentao0717.cn · Neobrutalism Skeleton
          </CardTitle>
          <CardDescription>
            初始化验证页面（暂未定稿最终布局）。所有博文、相册、足迹数据与自动化脚本均已保留。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            当前分支已切换为
            {' '}
            <code className="rounded-base border border-border bg-background px-1.5 py-0.5 font-mono text-xs">
              refactor/astro-neobrutalism
            </code>
            ，并接入
            {' '}
            <code className="rounded-base border border-border bg-background px-1.5 py-0.5 font-mono text-xs">
              neobrutalism.dev
            </code>
            {' '}
            默认色板与组件。
          </p>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-3">
          <Button
            onClick={() => window.open('/api/health', '_blank', 'noopener,noreferrer')}
          >
            <Rocket />
            Check Worker /api/health
          </Button>
          <Button variant="neutral" onClick={handleToggleTheme}>
            {isDark ? 'Switch to Light' : 'Switch to Dark'}
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
