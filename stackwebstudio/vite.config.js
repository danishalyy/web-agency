import { cpSync, globSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// source/studio.py writes the pages into site/. Every one of them is an entry.
// The placeholder testimonials page is only built with PREVIEW=1, never for the live site.
const preview = process.env.PREVIEW === '1'
const pages = globSync('site/**/*.html').filter((f) => preview || !f.includes('testimonials-preview'))

export default defineConfig({
  root: 'site',
  publicDir: '../public',
  appType: 'mpa',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 800,
    rolldownOptions: { input: pages.map((f) => resolve(f)) },
  },
  plugins: preview
    ? [{ name: 'testimonials-preview', closeBundle() { cpSync('source/preview/tone.mp3', 'dist/testimonials-preview/tone.mp3') } }]
    : [],
})
