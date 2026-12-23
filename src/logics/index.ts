import dayjs from 'dayjs'

export const THEME_STORAGE_KEY = 'theme'

export function getStoredTheme(): boolean {
  if (typeof window === 'undefined')
    return false

  const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
  if (stored === 'dark')
    return true
  if (stored === 'light')
    return false

  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function applyTheme(dark: boolean): void {
  if (typeof document === 'undefined')
    return

  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  window.localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light')
}

/**
 * Credit to [@hooray](https://github.com/hooray)
 * @see https://github.com/vuejs/vitepress/pull/2347
 */
export function toggleThemeWithTransition(event?: MouseEvent): boolean {
  if (typeof document === 'undefined')
    return false

  const nextDark = !document.documentElement.classList.contains('dark')
  const doc = document as Document & {
    startViewTransition?: (callback: () => void | Promise<void>) => { ready: Promise<void> }
  }
  const isAppearanceTransition = typeof doc.startViewTransition === 'function'
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!isAppearanceTransition || !event) {
    applyTheme(nextDark)
    return nextDark
  }

  const x = event.clientX
  const y = event.clientY
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )

  const transition = doc.startViewTransition!(() => {
    applyTheme(nextDark)
  })

  transition.ready
    .then(() => {
      const clipPath = [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`,
      ]
      document.documentElement.animate(
        {
          clipPath: nextDark
            ? [...clipPath].reverse()
            : clipPath,
        },
        {
          duration: 400,
          easing: 'ease-out',
          pseudoElement: nextDark
            ? '::view-transition-old(root)'
            : '::view-transition-new(root)',
        },
      )
    })
    .catch(() => {})

  return nextDark
}

export function formatDate(d: string | Date, onlyDate = true) {
  const date = dayjs(d)
  if (onlyDate || date.year() === dayjs().year())
    return date.format('MM-DD')
  return date.format('YYYY-MM-DD')
}
