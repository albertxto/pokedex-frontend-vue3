import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

const resolvePath = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolvePath('./src'),
      // Provided by vite-plugin-pwa, which is not loaded in unit tests
      'virtual:pwa-register': resolvePath('./tests/unit/stubs/pwa-register.ts')
    }
  },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.spec.ts'],
    setupFiles: ['tests/unit/setup.ts'],
    mockReset: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    // Fixed values, so the tests do not depend on the local .env file
    env: {
      VITE_API_BASE_URL: 'https://api.test/v1/',
      VITE_GITHUB_URL: 'https://github.test/',
      VITE_POKEAPI_HOST_NAME: 'pokeapi.test',
      VITE_POKEAPI_PROTOCOL: 'https',
      VITE_POKEAPI_VERSION_PATH: '/api/v2/',
      VITE_POKEMON_IMAGE_URL: 'https://images.test'
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,vue}'],
      exclude: [
        // Types only
        'src/**/*.d.ts',
        'src/types/**',
        // Unused, and cannot be loaded because it imports a file that does not exist
        'src/components/headers/HeaderStats.vue'
      ],
      reporter: ['text', 'html'],
      thresholds: { 100: true }
    }
  }
})
