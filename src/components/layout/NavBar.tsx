import { Menu, Moon, Sun, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toggleThemeWithTransition } from '@/logics'

interface NavBarProps {
  currentPath?: string
  className?: string
}

const NAV_ITEMS = [
  { label: '博客', href: '/posts' },
  { label: '项目', href: '/projects' },
  { label: '收藏', href: '/collections' },
  { label: '摄影', href: '/photos' },
  { label: '友链', href: '/friends' },
]

export function NavBar({ currentPath, className }: NavBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header
      className={cn(
        'sticky top-0 z-40 shrink-0 border-b-2 border-border bg-secondary-background/95 backdrop-blur-xs',
        className,
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <a
          href="/"
          className="inline-flex items-center gap-2.5 rounded-base border-2 border-border bg-main px-3 py-1.5 text-sm font-heading text-main-foreground shadow-shadow transition-transform hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
        >
          <span className="inline-block size-2.5 rounded-full border-2 border-border bg-secondary-background" />
          <span className="tracking-tight">槑囿脑袋</span>
        </a>

        <nav
          aria-label="主导航"
          className="hidden items-center gap-1.5 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentPath?.startsWith(item.href)
            return (
              <a
                key={item.label}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'rounded-base border-2 px-3 py-1.5 text-sm font-heading transition-all',
                  isActive
                    ? 'border-border bg-main text-main-foreground shadow-[2px_2px_0px_0px_var(--border)]'
                    : 'border-transparent text-foreground hover:border-border hover:bg-background',
                )}
              >
                {item.label}
              </a>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="neutral"
            size="icon-sm"
            aria-label="GitHub"
            title="GitHub (@eeee0717)"
            onClick={() => window.open('https://github.com/eeee0717', '_blank', 'noopener,noreferrer')}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.475 2 2 6.475 2 12a9.994 9.994 0 0 0 6.838 9.488c.5.087.687-.213.687-.476 0-.237-.013-1.024-.013-1.862-2.512.463-3.162-.612-3.362-1.175-.113-.288-.6-1.175-1.025-1.413-.35-.187-.85-.65-.013-.662.788-.013 1.35.725 1.538 1.025.9 1.512 2.338 1.087 2.912.825.088-.65.35-1.087.638-1.337-2.225-.25-4.55-1.113-4.55-4.938 0-1.088.387-1.987 1.025-2.688-.1-.25-.45-1.275.1-2.65 0 0 .837-.262 2.75 1.026a9.28 9.28 0 0 1 2.5-.338c.85 0 1.7.112 2.5.337 1.912-1.3 2.75-1.024 2.75-1.024.55 1.375.2 2.4.1 2.65.637.7 1.025 1.587 1.025 2.687 0 3.838-2.337 4.688-4.562 4.938.362.312.675.912.675 1.85 0 1.337-.013 2.412-.013 2.75 0 .262.188.574.688.474A10.016 10.016 0 0 0 22 12c0-5.525-4.475-10-10-10Z" />
            </svg>
          </Button>
          <Button
            variant="neutral"
            size="icon-sm"
            aria-label="Twitter / X"
            title="X (@chentao_007)"
            onClick={() => window.open('https://x.com/chentao_007', '_blank', 'noopener,noreferrer')}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.205 2.25h3.308l-7.227 8.26 8.502 11.24H16.13l-5.214-6.817L4.95 21.75H1.64l7.73-8.835L1.215 2.25H8.04l4.713 6.231zm-1.161 17.52h1.833L7.045 4.126H5.078z" />
            </svg>
          </Button>
          <Button
            variant="default"
            size="icon-sm"
            onClick={event => toggleThemeWithTransition(event.nativeEvent)}
            aria-label="切换浅色/深色主题"
            title="切换浅色 / 深色模式"
          >
            <Sun className="hidden dark:block" aria-hidden="true" />
            <Moon className="block dark:hidden" aria-hidden="true" />
          </Button>
          <Button
            variant="neutral"
            size="icon-sm"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={mobileMenuOpen ? '关闭导航菜单' : '打开导航菜单'}
            title={mobileMenuOpen ? '关闭导航菜单' : '打开导航菜单'}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="移动端主导航"
          className="border-t-2 border-border bg-secondary-background px-4 py-3 md:hidden"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-5 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath?.startsWith(item.href)
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'rounded-base border-2 px-2 py-1.5 text-center text-xs font-heading transition-all',
                    isActive
                      ? 'border-border bg-main text-main-foreground shadow-[2px_2px_0px_0px_var(--border)]'
                      : 'border-border/40 bg-background text-foreground hover:border-border',
                  )}
                >
                  {item.label}
                </a>
              )
            })}
          </div>
        </nav>
      )}
    </header>
  )
}
