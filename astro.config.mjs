import node from '@astrojs/node';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  integrations: [react()],
  // Every page is a static file. Only /api runs on the server.
  adapter: node({ mode: 'standalone', bodySizeLimit: 13 * 1024 * 1024 }),
  // src/server/api.ts checks the origin of every change against APP_URL, and better-auth does the same for signing in.
  // Astro's own check guesses the address, which is wrong behind a proxy, and covers only forms.
  security: { checkOrigin: false },
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false },
});
