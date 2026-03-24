import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { nodePolyfills } from 'vite-plugin-node-polyfills'
import path from 'path'
import type { Plugin } from 'vite'

// Prevent Vite from setting Content-Encoding: gzip on .dat.gz dict files.
// The browser would auto-decompress them, but kuromoji expects raw gzip bytes.
const serveDictAsRaw: Plugin = {
  name: 'serve-dict-as-raw',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url?.startsWith('/dict/') && req.url.endsWith('.gz')) {
        const orig = res.setHeader.bind(res)
        res.setHeader = function (name: string, value: string | number | readonly string[]) {
          if (name.toLowerCase() === 'content-encoding') return res
          return orig(name, value)
        }
      }
      next()
    })
  },
}

export default defineConfig({
  plugins: [react(), nodePolyfills(), serveDictAsRaw],
  resolve: {
    alias: {
      'zlibjs/bin/gunzip.min.js': path.resolve('./src/shims/gunzip.min.js'),
    },
  },
  optimizeDeps: { include: ['kuromoji'] },
})
