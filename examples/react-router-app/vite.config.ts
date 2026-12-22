import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { intlayer } from 'vite-intlayer';

export default defineConfig({
  optimizeDeps: {
    // Lets Vite find every dependency at startup: found one by one, each batch
    // reloads the first page
    entries: ['app/root.tsx', 'app/routes/*.tsx'],
  },
  plugins: [tailwindcss(), reactRouter(), intlayer()],
});
