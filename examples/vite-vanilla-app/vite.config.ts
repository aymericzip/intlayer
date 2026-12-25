import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { intlayer } from 'vite-intlayer';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [intlayer(), tailwindcss()],
});
