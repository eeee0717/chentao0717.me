/* eslint-disable no-console */

import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import matter from 'gray-matter'

const postsDir = path.resolve(process.cwd(), 'content/posts')
const postIdPattern = /^\d+$/
const minPostId = 1000
const DATE_SENTINEL = '__CHENTAO_DATE_SENTINEL__'
const REMOVED_KEYS = new Set(['art', 'type', 'image'])
const KEY_ORDER = ['title', 'postId', 'date', 'lang', 'duration', 'draft', 'ai', 'authorship', 'summary']

function isPostFile(file) {
  const baseName = path.basename(file)
  return /\.mdx?$/.test(baseName) && !/^index\.mdx?$/.test(baseName)
}

function getAllPostFiles() {
  return fs.readdirSync(postsDir)
    .filter(isPostFile)
    .sort()
    .map(file => path.join(postsDir, file))
}

function getStagedPostFiles() {
  try {
    const output = execSync('git diff --cached --name-only --diff-filter=ACM', {
      encoding: 'utf-8',
    })
    return output
      .split('\n')
      .map(file => file.trim())
      .filter(file => file.startsWith('content/posts/') && isPostFile(file))
      .map(file => path.resolve(process.cwd(), file))
      .filter(fullPath => fs.existsSync(fullPath))
  }
  catch {
    return []
  }
}

function extractRawDate(raw) {
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!fmMatch)
    return undefined
  const dateMatch = fmMatch[1].match(/^date:[ \t]*(.+?)[ \t]*$/m)
  return dateMatch ? dateMatch[1] : undefined
}

function formatLocalTimestamp(now = new Date()) {
  const pad = n => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

function calcDuration(markdown, isMdx = false) {
  const withoutEsm = isMdx
    ? markdown.replace(/^(?:import|export)\s.+$/gm, ' ')
    : markdown
  const cleaned = withoutEsm
    .replace(/```[\s\S]*?```/g, block => block.replace(/```[^\n]*\n?|\n?```/g, ' '))
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/<[^>]+>/g, ' ')

  const cjkMatches = cleaned.match(/[\u4E00-\u9FFF\u3400-\u4DBF\uF900-\uFAFF]/g)
  const cjkCount = cjkMatches ? cjkMatches.length : 0
  const latinMatches = cleaned
    .replace(/[\u4E00-\u9FFF\u3400-\u4DBF\uF900-\uFAFF]/g, ' ')
    .match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)
  const latinCount = latinMatches ? latinMatches.length : 0

  const minutes = Math.max(1, Math.round((cjkCount + latinCount) / 200))
  return `${minutes}min`
}

function buildOrderedFrontmatter(data, postId, duration) {
  const ordered = {}
  const merged = {
    ...data,
    postId,
    date: DATE_SENTINEL,
    duration,
  }

  for (const key of KEY_ORDER) {
    if (key in merged && merged[key] !== undefined)
      ordered[key] = merged[key]
  }

  for (const [key, value] of Object.entries(merged)) {
    if (REMOVED_KEYS.has(key) || key in ordered || value === undefined)
      continue
    ordered[key] = value
  }

  return ordered
}

function main() {
  const isStagedMode = process.argv.includes('--staged')
  const allFiles = getAllPostFiles()
  const existingIds = new Map()

  for (const fullPath of allFiles) {
    const fileName = path.basename(fullPath)
    const raw = fs.readFileSync(fullPath, 'utf-8')
    const { data } = matter(raw)
    const rawId = data.postId !== undefined && data.postId !== null ? String(data.postId).trim() : ''

    if (!rawId)
      continue

    if (!postIdPattern.test(rawId))
      throw new Error(`Invalid postId in ${fileName}: ${rawId}. Use digits only.`)

    const duplicated = existingIds.get(rawId)
    if (duplicated)
      throw new Error(`Duplicate postId ${rawId} in ${duplicated} and ${fileName}`)

    existingIds.set(rawId, fileName)
  }

  const targetFiles = isStagedMode ? getStagedPostFiles() : allFiles
  if (isStagedMode && targetFiles.length === 0) {
    console.log('✓ No staged post files to sync')
    return
  }

  let nextPostId = Math.max(minPostId, ...[...existingIds.keys()].map(Number)) + 1
  let updatedCount = 0

  for (const fullPath of targetFiles) {
    const raw = fs.readFileSync(fullPath, 'utf-8')
    const { data, content } = matter(raw)
    const existingId = data.postId !== undefined && data.postId !== null ? String(data.postId).trim() : ''
    const postId = existingId || String(nextPostId++)
    const resolvedDate = extractRawDate(raw) ?? formatLocalTimestamp()
    const duration = calcDuration(content, fullPath.endsWith('.mdx'))
    const orderedData = buildOrderedFrontmatter(data, postId, duration)

    const stringified = matter.stringify(content, orderedData)
    const updated = stringified.replace(
      new RegExp(`^date:[ \\t]*(?:'${DATE_SENTINEL}'|"${DATE_SENTINEL}"|${DATE_SENTINEL})$`, 'm'),
      `date: ${resolvedDate}`,
    )

    if (updated === raw)
      continue

    fs.writeFileSync(fullPath, updated, 'utf-8')
    updatedCount++
    console.log(`✓ Synced frontmatter (${postId}, ${duration}): ${path.relative(process.cwd(), fullPath)}`)

    if (isStagedMode)
      execSync(`git add "${fullPath}"`, { encoding: 'utf-8' })
  }

  if (updatedCount === 0)
    console.log('✓ All post frontmatter is already up to date')
}

main()
