import type { MouseEvent, ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { NavBar } from '@/components/layout/NavBar'
import { getStoredTheme, toggleThemeWithTransition } from '@/logics'

interface SiteShellProps {
  currentPath?: string
  footerExtra?: ReactNode
  children: ReactNode
}

export function SiteShell({ currentPath, footerExtra, children }: SiteShellProps) {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    setIsDark(getStoredTheme())
  }, [])

  function handleToggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const nextDark = toggleThemeWithTransition(event.nativeEvent)
    setIsDark(nextDark)
  }

  return (
    <div className="bg-dot-grid flex min-h-dvh flex-col">
      <NavBar isDark={isDark} onToggleTheme={handleToggleTheme} currentPath={currentPath} />

      <main className="flex-1">
        {children}
      </main>

      <footer className="shrink-0 border-t-2 border-border bg-secondary-background px-4 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs opacity-75">
            CC BY-NC-SA 4.0 · 2024 - PRESENT © 槑囿脑袋
          </span>
          {footerExtra}
        </div>
      </footer>
    </div>
  )
}
