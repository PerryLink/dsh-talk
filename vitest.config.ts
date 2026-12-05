import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/**/*.spec.ts'],
    environment: 'node',
    pool: 'forks',
    // Alpha.4's host packages import dozens of additional modules per loader
    // row; the fork-driven composition tests take ~17s on a cold /mnt/d cache,
    // well past vitest's 5s default (the runner itself is bounded at 120s).
    testTimeout: 30_000,
    // Removes the audio-export temp directories this run created: vitest
    // terminates its fork workers without running their own exit handlers.
    globalSetup: ['./tests/global-setup.ts'],
  },
})
