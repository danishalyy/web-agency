import { defineConfig } from 'vite'

// The site ships static directory indexes. Vite only needs to process the root.
export default defineConfig({ appType: 'mpa' })
