import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://gethuk-take-tawangmangu.vercel.app',
  output: 'static',
  build: {
    inlineStylesheets: 'never',
  },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
