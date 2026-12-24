/* eslint-disable no-console */

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env')
  if (!fs.existsSync(envPath))
    return

  const content = fs.readFileSync(envPath, 'utf-8')
  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#'))
      continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex <= 0)
      continue
    const key = trimmed.slice(0, eqIndex).trim()
    let value = trimmed.slice(eqIndex + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith('\'') && value.endsWith('\'')))
      value = value.slice(1, -1)
    if (!(key in process.env))
      process.env[key] = value
  }
}

function parseProjectName(argv) {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--project' && argv[i + 1])
      return argv[i + 1]
    if (arg.startsWith('--project='))
      return arg.slice('--project='.length)
    if (!arg.startsWith('-'))
      return arg
  }
  return process.env.CF_PAGES_PROJECT
}

function runOrExit(command, args) {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  if (result.status !== 0)
    process.exit(result.status ?? 1)
}

function main() {
  loadEnv()
  const projectName = parseProjectName(process.argv.slice(2))

  if (!projectName) {
    console.error('✗ Missing Cloudflare Pages project name.')
    console.error('  Set CF_PAGES_PROJECT=<your-project-name> in .env, or run:')
    console.error('  pnpm deploy -- <your-project-name>')
    process.exit(1)
  }

  console.log(`\n🚀 Building and deploying to Cloudflare Pages project "${projectName}"...\n`)
  runOrExit('pnpm', ['build'])
  runOrExit('pnpm', ['exec', 'wrangler', 'pages', 'deploy', 'dist', '--project-name', projectName])
}

main()
