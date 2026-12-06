import { ArrowUpRight } from 'lucide-react'
import { SiteShell } from '@/components/layout/SiteShell'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import type { FriendEntry } from '@/lib/friendships'
import { cn } from '@/lib/utils'

export function FriendshipsView({ friends }: { friends: FriendEntry[] }) {
  return (
    <SiteShell currentPath="/friendship">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 rounded-base border-2 border-border bg-secondary-background p-6 shadow-shadow">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge className="bg-main font-mono text-main-foreground">
              FRIENDS //
              {' '}
              {friends.length}
            </Badge>
          </div>
          <h1 className="text-4xl font-heading tracking-tight sm:text-5xl">
            Friends
          </h1>
          <p className="mt-1.5 text-sm opacity-75">
            Friends I've met on the internet.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {friends.map(friend => (
            <a
              key={friend.website}
              href={friend.website}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-4 rounded-base border-2 border-border bg-secondary-background p-5 shadow-shadow transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
            >
              <img
                src={friend.avatar}
                alt={friend.username}
                width={56}
                height={56}
                loading="lazy"
                className="size-14 shrink-0 rounded-base border-2 border-border bg-background object-cover"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="truncate text-base font-heading group-hover:underline">
                    {friend.username}
                  </h2>
                  <ArrowUpRight className="size-4 shrink-0 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>

                <span className="inline-block max-w-full truncate rounded-base border border-border/60 bg-background px-1.5 py-0.5 font-mono text-[11px] opacity-80">
                  {friend.hostname}
                </span>

                {friend.description && (
                  <p className="line-clamp-2 text-sm leading-relaxed opacity-80">
                    {friend.description}
                  </p>
                )}
              </div>
            </a>
          ))}
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 rounded-base border-2 border-border bg-secondary-background p-5 shadow-shadow sm:flex-row sm:items-center">
          <div className="space-y-1">
            <Badge variant="neutral" className="font-mono text-[11px]">
              EXCHANGE LINKS
            </Badge>
            <p className="font-mono text-xs opacity-80">
              槑囿脑袋 · https://chentao0717.cn
            </p>
          </div>
          <a
            href="https://github.com/eeee0717/chentao0717.me/blob/main/src/data/friendships.yaml"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: 'neutral', size: 'sm' }), 'font-mono')}
          >
            friendships.yaml
            <ArrowUpRight />
          </a>
        </div>
      </div>
    </SiteShell>
  )
}
