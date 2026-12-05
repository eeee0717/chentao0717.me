import type { MouseEvent } from 'react'
import { LayoutGrid, Moon, Newspaper, Sparkles, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { HomeBento } from '@/components/home/variants/HomeBento'
import { HomeEditorial } from '@/components/home/variants/HomeEditorial'
import { HomeFocused } from '@/components/home/variants/HomeFocused'
import { NavBar } from '@/components/layout/NavBar'
import { Button } from '@/components/ui/button'
import type { HomeData } from '@/lib/home-types'
import { cn } from '@/lib/utils'
import { getStoredTheme, toggleThemeWithTransition } from '@/logics'

type VariantId = 'bento' | 'editorial' | 'focused'

const VARIANTS: Array<{
  id: VariantId
  label: string
  icon: typeof LayoutGrid
}> = [
  { id: 'bento', label: 'V1 · Bento', icon: LayoutGrid },
  { id: 'editorial', label: 'V2 · Poster', icon: Newspaper },
  { id: 'focused', label: 'V3 · Focused', icon: Sparkles },
]

function isVariantId(value: string | null): value is VariantId {
  return value === 'bento' || value === 'editorial' || value === 'focused'
}

export function HomepagePlayground({ data }: { data: HomeData }) {
  const [variant, setVariant] = useState<VariantId>('bento')
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    setIsDark(getStoredTheme())
    const param = new URLSearchParams(window.location.search).get('v')
    if (isVariantId(param))
      setVariant(param)
  }, [])

  function selectVariant(next: VariantId) {
    setVariant(next)
    const url = new URL(window.location.href)
    url.searchParams.set('v', next)
    window.history.replaceState({}, '', url.toString())
  }

  function handleToggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const nextDark = toggleThemeWithTransition(event.nativeEvent)
    setIsDark(nextDark)
  }

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden">
      <NavBar isDark={isDark} onToggleTheme={handleToggleTheme} />

      <main className="flex min-h-0 flex-1 flex-col">
        {variant === 'bento' && <HomeBento data={data} />}
        {variant === 'editorial' && <HomeEditorial data={data} />}
        {variant === 'focused' && <HomeFocused data={data} />}
      </main>

      <footer
        role="region"
        aria-label="Homepage prototype switcher"
        className="shrink-0 border-t-2 border-border bg-secondary-background px-4 py-2 sm:px-6"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs opacity-75">
            CC BY-NC-SA 4.0 · chentao0717.cn
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            {VARIANTS.map(({ id, label, icon: Icon }) => {
              const active = variant === id
              return (
                <Button
                  key={id}
                  size="xs"
                  variant={active ? 'default' : 'neutral'}
                  onClick={() => selectVariant(id)}
                  aria-pressed={active}
                  className={cn(
                    'font-mono',
                    !active && 'shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background',
                  )}
                >
                  <Icon className="size-3.5" />
                  <span>{label}</span>
                </Button>
              )
            })}

            <div className="mx-0.5 h-5 w-0.5 bg-border" aria-hidden="true" />

            <Button
              size="icon-xs"
              variant="neutral"
              onClick={handleToggleTheme}
              aria-label="Toggle color theme"
              title={isDark ? 'Switch to Light' : 'Switch to Dark'}
              className="shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-background"
            >
              {isDark ? <Sun /> : <Moon />}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
