import cloudflare from '@astrojs/cloudflare'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'
import { rehypeTypography } from './src/plugins/rehype-typography'
import { remarkMagicLinks } from './src/plugins/remark-magic-links'

export default defineConfig({
  site: 'https://chentao0717.cn',
  output: 'static',
  redirects: {
    '/friendship': '/friends',
  },
  adapter: cloudflare(),
  integrations: [react(), mdx()],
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
