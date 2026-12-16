import type { ReactNode } from 'react'
import { RotateCcw, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const SURFACE_CLASSES = {
  plain: 'bg-background',
  dot: 'bg-dot-grid',
  graph: 'bg-graph-grid',
} as const

export interface InteractiveStageProps {
  title?: string
  badge?: string
  description?: string
  surface?: keyof typeof SURFACE_CLASSES
  onReset?: () => void
  footer?: ReactNode
  className?: string
  children: ReactNode
}

/**
 * Shared Neobrutalism frame for interactive React Islands embedded inside MDX articles.
 */
export function InteractiveStage({
  title,
  badge = 'INTERACTIVE',
  description,
  surface = 'dot',
  onReset,
  footer,
  className,
  children,
}: InteractiveStageProps) {
  const showHeader = Boolean(title || description || onReset)

  return (
    <section
      className={cn(
        'not-prose my-7 overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow',
        className,
      )}
    >
      {showHeader && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-border bg-secondary-background px-4 py-3 sm:px-5">
          <div className="min-w-0 space-y-1">
            {(badge || title) && (
              <div className="flex flex-wrap items-center gap-2">
                {badge && (
                  <Badge className="bg-main font-mono text-[10px] font-heading text-main-foreground">
                    <Sparkles className="size-3" />
                    {badge}
                  </Badge>
                )}
                {title && (
                  <h3 className="text-sm font-heading tracking-tight text-foreground sm:text-base">
                    {title}
                  </h3>
                )}
              </div>
            )}
            {description && (
              <p className="text-xs leading-relaxed text-foreground/75">
                {description}
              </p>
            )}
          </div>

          {onReset && (
            <Button
              type="button"
              variant="neutral"
              size="xs"
              onClick={onReset}
              className="shrink-0 font-mono"
            >
              <RotateCcw />
              重置
            </Button>
          )}
        </header>
      )}

      <div className={cn('p-4 sm:p-5', SURFACE_CLASSES[surface])}>
        {children}
      </div>

      {footer && (
        <footer className="border-t-2 border-border bg-background/80 px-4 py-2.5 text-xs text-foreground/80 sm:px-5">
          {footer}
        </footer>
      )}
    </section>
  )
}
