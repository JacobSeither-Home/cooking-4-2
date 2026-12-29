import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/cooking-4-2/',
  plugins: [
        react({ include: /\.(jsx|js)$/ }),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,   // src/services/appUpdates.js registers it
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Cooking 4 2',
        short_name: 'Cooking 4 2',
        description: 'Meal planning for two households',
        theme_color: '#0D0608',
        background_color: '#0D0608',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/cooking-4-2/',
        start_url: '/cooking-4-2/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },
      workbox: {
        // A new version takes over as soon as it downloads, so a plain reload loads
        // it. The plugin only sets these itself when it does the registering.
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: { cacheName: 'google-fonts-cache', expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 } }
          }
        ]
      }
    })
  ],
  resolve: {
    alias: { '@': '/src' }
  }
})
