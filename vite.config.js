import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// Serves /marriage and /reception (with or without trailing slash) during
// `npm run dev` and `npm run preview` without touching the React SPA routes.
const weddingRoutesPlugin = () => {
  const rewriteWeddingUrls = (req, _res, next) => {
    if (req.url) {
      const [pathname, query] = req.url.split('?')
      const qs = query ? `?${query}` : ''
      if (pathname === '/marriage' || pathname === '/marriage/') {
        req.url = `/marriage/index.html${qs}`
      } else if (pathname === '/reception' || pathname === '/reception/') {
        req.url = `/reception/index.html${qs}`
      }
    }
    next()
  }

  return {
    name: 'wedding-standalone-routes',
    configureServer(server) {
      server.middlewares.use(rewriteWeddingUrls)
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewriteWeddingUrls)
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), weddingRoutesPlugin()],
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
      },
    },
  },
  build: {
    target: 'es2015', // or 'esnext'
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        marriage: resolve(__dirname, 'marriage/index.html'),
        reception: resolve(__dirname, 'reception/index.html'),
      },
    },
  },
})
