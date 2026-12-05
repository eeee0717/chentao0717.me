import type { MouseEvent } from 'react'
import { useEffect, useState } from 'react'
import { HomeBento } from '@/components/home/HomeBento'
import { NavBar } from '@/components/layout/NavBar'
import type { HomeData } from '@/lib/home-types'
import { getStoredTheme, toggleThemeWithTransition } from '@/logics'

export function HomePage({ data }: { data: HomeData }) {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    setIsDark(getStoredTheme())
  }, [])

  function handleToggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const nextDark = toggleThemeWithTransition(event.nativeEvent)
    setIsDark(nextDark)
  }

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden">
      <NavBar isDark={isDark} onToggleTheme={handleToggleTheme} />

      <main className="flex min-h-0 flex-1 flex-col">
        <HomeBento data={data} />
      </main>

      <footer className="shrink-0 border-t-2 border-border bg-secondary-background px-4 py-2 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 font-mono text-xs opacity-75">
          <span>CC BY-NC-SA 4.0 · chentao0717.cn</span>
          <span>2024 - PRESENT © 槑囿脑袋</span>
        </div>
      </footer>
    </div>
  )
}
