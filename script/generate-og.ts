/* eslint-disable no-console */
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import React from 'react'
import satori from 'satori'
import sharp from 'sharp'
import { parse as parseYaml } from 'yaml'
import type { SiteOgCollection, SiteOgTrip } from '../src/components/posts/SiteOgCard'
import { SiteOgCard } from '../src/components/posts/SiteOgCard'
import { SocialCard } from '../src/components/posts/SocialCard'
import { OSS_PROJECTS } from '../src/lib/home-types'
import type { PostSummary } from '../src/lib/post-types'
import { SOCIAL_CARD_HEIGHT, SOCIAL_CARD_WIDTH } from '../src/lib/social-card-theme'

const SCHEMA_VERSION = 7
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const POSTS_DIR = path.join(ROOT_DIR, 'content/posts')
const OUTPUT_DIR = path.join(ROOT_DIR, 'public/og')
const POSTS_OUTPUT_DIR = path.join(OUTPUT_DIR, 'posts')
const MANIFEST_PATH = path.join(OUTPUT_DIR, '.manifest.json')
const FONT_CACHE_DIR = path.join(ROOT_DIR, 'node_modules/.cache/og-fonts')
const ICON_CACHE_DIR = path.join(ROOT_DIR, 'node_modules/.cache/og-icons')
const AVATAR_PATH = path.join(ROOT_DIR, 'public/avatar.png')
const FALLBACK_CJK_FONT = '/System/Library/Fonts/Supplemental/Arial Unicode.ttf'

const COLLECTIONS_PATH = path.join(ROOT_DIR, 'src/data/collections.yaml')
const FOOTPRINTS_PATH = path.join(ROOT_DIR, 'src/data/footprints.yaml')

const CITY_CODES: Record<string, string> = {
  嘉兴: 'JXN',
  千岛湖: 'QDH',
  台州: 'HYN',
  绍兴: 'SXZ',
  平潭: 'PTN',
  重庆: 'CKG',
  成都: 'CTU',
  天津: 'TSN',
  昆明: 'KMG',
  贵阳: 'KWE',
  厦门: 'XMN',
  桂林: 'KWL',
  上海: 'SHA',
  北京: 'PEK',
  杭州: 'HGH',
  首尔: 'ICN',
}

interface RawCollectionYamlItem {
  name: string
  cover: string
  status?: 'completed' | 'in_progress' | 'wishlist'
  start_date?: string
}

interface RawFootprintYamlCategory {
  label: string
  places?: Array<{ label: string, coords?: string, from?: string }>
}

interface SiteLiveMeta {
  currentCollection?: {
    name: string
    cover: string
    startDate?: string
    isInProgress: boolean
  }
  latestTrip?: SiteOgTrip
}

function formatCoords(coords?: string): string | undefined {
  if (!coords)
    return undefined
  const [latStr, lngStr] = coords.split(',').map(part => part.trim())
  const lat = Number(latStr)
  const lng = Number(lngStr)
  if (Number.isNaN(lat) || Number.isNaN(lng))
    return coords
  const latDir = lat >= 0 ? 'N' : 'S'
  const lngDir = lng >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lng).toFixed(2)}°${lngDir}`
}

function loadSiteLiveMeta(): SiteLiveMeta {
  let currentCollection: SiteLiveMeta['currentCollection']
  if (fs.existsSync(COLLECTIONS_PATH)) {
    const parsed = (parseYaml(fs.readFileSync(COLLECTIONS_PATH, 'utf-8')) ?? {}) as Record<string, RawCollectionYamlItem[]>
    const years = Object.keys(parsed).sort((a, b) => Number(b) - Number(a))
    const flattened: Array<NonNullable<SiteLiveMeta['currentCollection']>> = []
    for (const year of years) {
      const items = [...(parsed[year] ?? [])].reverse()
      for (const item of items) {
        flattened.push({
          name: item.name.replaceAll('_', ' '),
          cover: item.cover,
          startDate: item.start_date,
          isInProgress: item.status === 'in_progress',
        })
      }
    }
    currentCollection = flattened.find(item => item.isInProgress) ?? flattened[0]
  }

  let latestTrip: SiteOgTrip | undefined
  if (fs.existsSync(FOOTPRINTS_PATH)) {
    const categories = (parseYaml(fs.readFileSync(FOOTPRINTS_PATH, 'utf-8')) ?? []) as RawFootprintYamlCategory[]
    const visited = categories.find(c => c.label === 'Visited')?.places ?? []
    const last = visited.at(-1)
    if (last) {
      const fromLabel = last.from ?? '杭州'
      latestTrip = {
        label: last.label,
        code: CITY_CODES[last.label] ?? 'DST',
        fromLabel,
        fromCode: CITY_CODES[fromLabel] ?? 'HGH',
        coords: formatCoords(last.coords ? String(last.coords) : undefined),
        tripNumber: visited.length,
      }
    }
  }

  return { currentCollection, latestTrip }
}

interface OgTarget {
  key: string
  outPath: string
  hash: string
  post: PostSummary
  badgeLabel?: string
  railHero?: string
  railCta?: string
  railBadge?: string
  showDate: boolean
  siteMeta?: SiteLiveMeta
}

type SatoriWeight = 500 | 700 | 900

interface SatoriFont {
  name: string
  data: Buffer
  weight: SatoriWeight
  style: 'normal'
}

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex').slice(0, 16)
}

function formatDateStr(rawDate: unknown): string {
  if (rawDate instanceof Date)
    return rawDate.toISOString().slice(0, 10)
  return String(rawDate ?? '').slice(0, 10)
}

function collectTargets(): OgTarget[] {
  const targets: OgTarget[] = []

  const sitePost: PostSummary = {
    id: 'site',
    postId: 'site',
    title: 'Hello，我是槑囿脑袋。',
    dateStr: '2026-12-06',
    year: '2026',
    lang: 'zh',
    ai: true,
    summary: 'Cherry Studio 核心开发者，记录全栈工程、开源项目、收藏与生活摄影。',
  }

  const siteMeta = loadSiteLiveMeta()
  targets.push({
    key: 'site',
    outPath: path.join(OUTPUT_DIR, 'site.png'),
    hash: sha256(JSON.stringify({ v: SCHEMA_VERSION, sitePost, siteMeta })),
    post: sitePost,
    badgeLabel: 'CHENTAO0717.CN',
    railHero: '首页',
    railCta: '访问主页 ↗',
    railBadge: '个人主页 · 1200×630',
    showDate: false,
    siteMeta,
  })

  if (!fs.existsSync(POSTS_DIR))
    return targets

  const files = fs.readdirSync(POSTS_DIR)
    .filter(file => /\.mdx?$/.test(file) && !/^index\.mdx?$/.test(file))
    .sort()

  for (const file of files) {
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8')
    const { data } = matter(raw)

    if (data.draft === true || data.private === true)
      continue

    const postId = data.postId !== undefined ? String(data.postId) : ''
    const title = typeof data.title === 'string' ? data.title : ''
    const dateStr = formatDateStr(data.date)
    if (!postId || !title || !dateStr)
      continue

    const post: PostSummary = {
      id: file.replace(/\.mdx?$/, ''),
      postId,
      title,
      dateStr,
      year: dateStr.slice(0, 4),
      duration: typeof data.duration === 'string' ? data.duration : undefined,
      lang: data.lang === 'en' ? 'en' : 'zh',
      ai: Boolean(data.ai),
      summary: typeof data.summary === 'string' ? data.summary : undefined,
    }

    targets.push({
      key: postId,
      outPath: path.join(POSTS_OUTPUT_DIR, `${postId}.png`),
      hash: sha256(JSON.stringify({ v: SCHEMA_VERSION, post })),
      post,
      showDate: true,
    })
  }

  return targets
}

async function fetchGoogleFontWoff(family: string, weight: number, text?: string): Promise<Buffer> {
  const cacheKey = sha256(`${family}-${weight}-${text ?? 'full'}`)
  const cacheFile = path.join(FONT_CACHE_DIR, `${cacheKey}.woff`)

  if (fs.existsSync(cacheFile))
    return fs.readFileSync(cacheFile)

  const url = new URL('https://fonts.googleapis.com/css2')
  url.searchParams.set('family', `${family}:wght@${weight}`)
  if (text)
    url.searchParams.set('text', text)

  const cssRes = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; MSIE 10.0)' },
  })
  if (!cssRes.ok)
    throw new Error(`Google Fonts CSS failed (${cssRes.status}) for ${family} ${weight}`)

  const css = await cssRes.text()
  const match = css.match(/src:\s*url\(([^)]+)\)/)
  if (!match?.[1])
    throw new Error(`No font URL found in CSS for ${family} ${weight}`)

  const fontRes = await fetch(match[1])
  if (!fontRes.ok)
    throw new Error(`Font download failed (${fontRes.status}) for ${family} ${weight}`)

  const buf = Buffer.from(await fontRes.arrayBuffer())
  fs.mkdirSync(FONT_CACHE_DIR, { recursive: true })
  fs.writeFileSync(cacheFile, buf)
  return buf
}

async function loadFonts(targets: OgTarget[]): Promise<SatoriFont[]> {
  const staticChars = '槑囿脑袋 @0x0717 ASTRO × REACT CHENTAO0717.CN 你好我是核心开发者记录全栈工程开源项目收藏与生活摄影博客文章登机牌个人主页杭州技术栈生活切面最近足迹进行中看过始于封面扫码阅读全文访问主页欢迎前往 ·×↗…#$°→0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz,-.:/()（）《》【】「」“”‘’！？、，。：；— '
  const charSet = new Set(staticChars)
  for (const target of targets) {
    for (const ch of target.post.title)
      charSet.add(ch)
    if (target.post.summary) {
      for (const ch of target.post.summary)
        charSet.add(ch)
    }
    if (target.badgeLabel) {
      for (const ch of target.badgeLabel)
        charSet.add(ch)
    }
    if (target.railHero) {
      for (const ch of target.railHero)
        charSet.add(ch)
    }
    if (target.railCta) {
      for (const ch of target.railCta)
        charSet.add(ch)
    }
    if (target.railBadge) {
      for (const ch of target.railBadge)
        charSet.add(ch)
    }
    if (target.siteMeta?.currentCollection?.name) {
      for (const ch of target.siteMeta.currentCollection.name)
        charSet.add(ch)
    }
    if (target.siteMeta?.latestTrip?.label) {
      for (const ch of target.siteMeta.latestTrip.label)
        charSet.add(ch)
    }
    if (target.siteMeta?.latestTrip?.fromLabel) {
      for (const ch of target.siteMeta.latestTrip.fromLabel)
        charSet.add(ch)
    }
  }

  const subsetText = [...charSet].sort().join('')
  const fonts: SatoriFont[] = []

  try {
    const geist700 = await fetchGoogleFontWoff('Geist Mono', 700)
    fonts.push({ name: 'Geist Mono', data: geist700, weight: 700, style: 'normal' })

    for (const weight of [500, 700, 900] as const) {
      const notoBuf = await fetchGoogleFontWoff('Noto Sans SC', weight, subsetText)
      fonts.push({ name: 'Noto Sans SC', data: notoBuf, weight, style: 'normal' })
    }
    return fonts
  }
  catch (err) {
    console.warn('⚠️  Google Fonts fetch failed, falling back to local font:', err instanceof Error ? err.message : err)
    if (fs.existsSync(FALLBACK_CJK_FONT)) {
      const fallbackBuf = fs.readFileSync(FALLBACK_CJK_FONT)
      for (const weight of [500, 700, 900] as const)
        fonts.push({ name: 'Noto Sans SC', data: fallbackBuf, weight, style: 'normal' })
      if (!fonts.some(f => f.name === 'Geist Mono'))
        fonts.push({ name: 'Geist Mono', data: fallbackBuf, weight: 700, style: 'normal' })
      return fonts
    }
    throw err
  }
}

async function loadProjectIcons(): Promise<Record<string, string>> {
  const icons: Record<string, string> = {}
  fs.mkdirSync(ICON_CACHE_DIR, { recursive: true })

  for (const project of OSS_PROJECTS) {
    const cacheFile = path.join(ICON_CACHE_DIR, `${sha256(project.icon)}.png`)
    try {
      let pngBuf: Buffer
      if (fs.existsSync(cacheFile)) {
        pngBuf = fs.readFileSync(cacheFile)
      }
      else {
        const res = await fetch(project.icon)
        if (!res.ok)
          throw new Error(`HTTP ${res.status}`)
        const rawBuf = Buffer.from(await res.arrayBuffer())
        pngBuf = await sharp(rawBuf).resize(48, 48).png().toBuffer()
        fs.writeFileSync(cacheFile, pngBuf)
      }
      icons[project.name] = `data:image/png;base64,${pngBuf.toString('base64')}`
    }
    catch (err) {
      console.warn(`⚠️  Failed to load icon for ${project.name}:`, err instanceof Error ? err.message : err)
    }
  }

  return icons
}

async function generateOg() {
  const force = process.argv.includes('--force')
  const targets = collectTargets()

  let manifest: Record<string, string> = {}
  if (!force && fs.existsSync(MANIFEST_PATH)) {
    try {
      manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8')) as Record<string, string>
    }
    catch {
      manifest = {}
    }
  }

  const pending = targets.filter(t => force || manifest[t.key] !== t.hash || !fs.existsSync(t.outPath))
  if (pending.length === 0) {
    console.log(`✓ OG images up to date (${targets.length} files)`)
    return
  }

  console.log(`🖼️  Generating ${pending.length} / ${targets.length} OG image(s)...`)
  fs.mkdirSync(POSTS_OUTPUT_DIR, { recursive: true })

  let avatarUri = '/avatar.png'
  if (fs.existsSync(AVATAR_PATH)) {
    const avatarPng = await sharp(AVATAR_PATH).resize(120, 120).png().toBuffer()
    avatarUri = `data:image/png;base64,${avatarPng.toString('base64')}`
  }

  const fonts = await loadFonts(pending)
  const siteTarget = pending.find(t => t.key === 'site')
  const projectIcons = siteTarget ? await loadProjectIcons() : {}

  let currentCollection: SiteOgCollection | undefined
  if (siteTarget?.siteMeta?.currentCollection) {
    const rawCol = siteTarget.siteMeta.currentCollection
    const coverPath = path.join(ROOT_DIR, 'public', rawCol.cover.replace(/^\//, ''))
    let coverDataUri: string | undefined
    if (fs.existsSync(coverPath)) {
      const coverPng = await sharp(coverPath).resize(144, 216, { fit: 'cover' }).png().toBuffer()
      coverDataUri = `data:image/png;base64,${coverPng.toString('base64')}`
    }
    currentCollection = {
      name: rawCol.name,
      coverDataUri,
      startDate: rawCol.startDate,
      isInProgress: rawCol.isInProgress,
    }
  }

  for (const target of pending) {
    const cardElement = target.key === 'site'
      ? React.createElement(SiteOgCard, {
        avatarSrc: avatarUri,
        projectIcons,
        currentCollection,
        latestTrip: target.siteMeta?.latestTrip,
      })
      : React.createElement(SocialCard, {
        post: target.post,
        mode: 'og',
        avatarSrc: avatarUri,
        badgeLabel: target.badgeLabel,
        railHero: target.railHero,
        railCta: target.railCta,
        railBadge: target.railBadge,
        showDate: target.showDate,
      })

    const svg = await satori(
      cardElement,
      {
        width: SOCIAL_CARD_WIDTH,
        height: SOCIAL_CARD_HEIGHT,
        fonts,
      },
    )

    await sharp(Buffer.from(svg))
      .png({ compressionLevel: 9 })
      .toFile(target.outPath)

    manifest[target.key] = target.hash
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf-8')
  console.log(`✓ Generated ${pending.length} OG PNGs in public/og/`)
}

generateOg().catch((error) => {
  console.error('✗ Failed to generate OG images:', error)
  process.exit(1)
})
