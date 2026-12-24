import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'
import { rehypeTypography } from './src/plugins/rehype-typography'
import { remarkMagicLinks } from './src/plugins/remark-magic-links'

function pruneUnpublishedPrivateAssets() {
  return {
    name: 'prune-unpublished-private-assets',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const privateDir = path.join(fileURLToPath(dir), 'private')
        if (!fs.existsSync(privateDir))
          return

        for (const entry of fs.readdirSync(privateDir, { withFileTypes: true })) {
          const entryPath = path.join(privateDir, entry.name)
          if (entry.isDirectory()) {
            if (!fs.existsSync(path.join(entryPath, 'index.html')))
              fs.rmSync(entryPath, { recursive: true, force: true })
          }
          else {
            fs.rmSync(entryPath, { force: true })
          }
        }

        if (fs.readdirSync(privateDir).length === 0)
          fs.rmSync(privateDir, { recursive: true, force: true })
      },
    },
  }
}

export default defineConfig({
  site: 'https://chentao0717.cn',
  output: 'static',
  redirects: {
    '/friendship': '/friends',
  },
  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: page => !new URL(page).pathname.startsWith('/private'),
    }),
    pruneUnpublishedPrivateAssets(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'vitesse-light',
        dark: 'vitesse-dark',
      },
      defaultColor: false,
      wrap: false,
    },
    remarkPlugins: [remarkMagicLinks],
    rehypePlugins: [rehypeTypography],
  },
})
