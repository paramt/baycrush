import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  build: {
    assetsInlineLimit: 24000,
    // The single-file edition uses the same module and needs no preloader.
    modulePreload: false,
    chunkSizeWarningLimit: 650
  }
})
