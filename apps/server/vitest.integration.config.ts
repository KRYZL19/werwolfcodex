import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.integration.ts'],
    maxThreads: 1,
    minThreads: 1,
  },
});
