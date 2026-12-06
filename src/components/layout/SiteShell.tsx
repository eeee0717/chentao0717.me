import type { ReactNode } from 'react'
import { NavBar } from '@/components/layout/NavBar'

interface SiteShellProps {
  currentPath?: string
  footerExtra?: ReactNode
  children: ReactNode
}

export function SiteShell({ currentPath, footerExtra, children }: SiteShellProps) {
  return (
    <div className="bg-dot-grid flex min-h-dvh flex-col">
      <NavBar currentPath={currentPath} />

      <main className="flex-1">
        {children}
      </main>

      <footer className="shrink-0 border-t-2 border-border bg-secondary-background px-4 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs opacity-75">
            CC BY-NC-SA 4.0 · 2024 - 至今 © 槑囿脑袋
          </span>
          {footerExtra}
        </div>
      </footer>
    </div>
  )
}
