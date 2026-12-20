import { defineConfig } from 'vitest/config'

// Unit tests: fast, run in plain Node.js, no Electron required.
// Keep business logic in src/shared or small main-process modules so it can be tested here.
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.d.ts', 'src/renderer/**', 'src/preload/**', 'src/main/index.ts'],
      reporter: ['text', 'html', 'lcov'],
    },
  },
})
