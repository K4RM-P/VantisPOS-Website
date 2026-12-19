// @ts-check
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { SITE_URL } from './src/config/site.ts'

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'auto' },
  integrations: [react(), sitemap({ filter: (p) => !/\/(404|privacy|terms)\/?$/.test(p) })],
  vite: { plugins: [tailwindcss()] },
})
