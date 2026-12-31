import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import nightwatchPlugin from 'vite-plugin-nightwatch'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    // Test reports must not reload the page
    watch: { ignored: ['**/coverage/**', '**/tests_output/**'] }
  },
  // Only scan the app, not the Nightwatch HTML report in tests_output
  optimizeDeps: {
    entries: ['index.html']
  },
  plugins: [
    nightwatchPlugin(),
    VitePWA({
      includeAssets: ['favicon.ico', 'robots.txt', 'apple-touch-icon.png'],
      manifest: {
        name: 'Pokédex',
        short_name: 'Pokédex',
        description: 'Pokédex website developed using Vue 3 in Vite',
        theme_color: '#333333',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    }),
    vue()
  ],
  resolve: {
    alias: [
      {
        find: '@', replacement: '/src'
      }
    ]
  }
})
