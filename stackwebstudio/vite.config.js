import { cpSync } from 'node:fs'
import { defineConfig } from 'vite'

// The site ships static directory indexes. Vite only needs to process the root.
// The placeholder testimonials page is added to Vercel previews (or with PREVIEW=1), never to a live build.
const preview = process.env.VERCEL_ENV === 'preview' || process.env.PREVIEW === '1'

export default defineConfig({
  appType: 'mpa',
  plugins: preview
    ? [{
        name: 'testimonials-preview',
        closeBundle() {
          cpSync('source/preview', 'dist/testimonials-preview', { recursive: true })
        },
      }]
    : [],
})
