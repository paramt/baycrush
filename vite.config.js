import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    assetsInlineLimit: 24000,
    // The single-file edition uses the same module and needs no preloader.
    modulePreload: false,
    chunkSizeWarningLimit: 650
  }
})
