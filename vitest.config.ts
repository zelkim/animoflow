import path from 'node:path';
import { defineConfig } from 'vitest/config';

const alias = {
  '@': path.resolve(import.meta.dirname, 'src'),
  '@tests': path.resolve(import.meta.dirname, 'tests'),
};

export default defineConfig({
  resolve: { alias },
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: 'node',
          environment: 'node',
          include: ['{scripts,eslint-rules,src}/**/*.test.ts'],
          // Mutation testing repeats every test hundreds of times. It uses a sample of 12 checklists instead of all.
          exclude: process.env['MUTATING'] ? ['**/sweep-*.test.ts', '**/node_modules/**'] : ['**/node_modules/**'],
          testTimeout: 30_000,
        },
      },
      {
        resolve: { alias },
        test: { name: 'dom', environment: 'happy-dom', include: ['src/**/*.test.tsx'] },
      },
    ],
  },
});
