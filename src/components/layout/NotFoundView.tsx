import { ArrowLeft, BookOpen } from 'lucide-react'
import { SiteShell } from '@/components/layout/SiteShell'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function NotFoundView() {
  return (
    <SiteShell>
      <div className="flex min-h-[calc(100dvh-10rem)] items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-xl rounded-base border-2 border-border bg-secondary-background p-8 text-center shadow-shadow sm:p-10">
          <div className="mb-4 flex justify-center">
            <Badge className="bg-[#FACC00] font-mono text-black">
              ERROR // 404
            </Badge>
          </div>
          <h1 className="font-mono text-6xl font-heading tracking-tight sm:text-7xl">
            404
          </h1>
          <p className="mt-3 text-base opacity-80">
            Nice to meet you tho!
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a href="/" className={cn(buttonVariants({ size: 'sm' }), 'font-mono')}>
              <ArrowLeft />
              Back Home
            </a>
            <a href="/posts" className={cn(buttonVariants({ variant: 'neutral', size: 'sm' }), 'font-mono')}>
              <BookOpen />
              Browse Blogs
            </a>
          </div>
        </div>
      </div>
    </SiteShell>
  )
}
