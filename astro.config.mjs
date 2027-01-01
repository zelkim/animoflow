import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  integrations: [react()],
  // Until the viewer exists (Milestone 2), the design system is the home page.
  redirects: { '/': '/design' },
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false },
});
