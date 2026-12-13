/// <reference types="vitest/config" />
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      routesDirectory: './src/app/routes',
      generatedRouteTree: './src/app/routeTree.gen.ts',
    }),
    react(),
    tailwindcss(),
  ],
  test: {
    environment: 'jsdom',
    // Por encima de `asyncUtilTimeout` (setup.ts): si no, la prueba corta antes.
    testTimeout: 15_000,
    setupFiles: ['./src/testing/setup.ts'],
    env: {
      VITE_API_URL: 'http://localhost:8000',
      VITE_CLERK_PUBLISHABLE_KEY: 'pk_test_falsa',
    },
  },
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
})
