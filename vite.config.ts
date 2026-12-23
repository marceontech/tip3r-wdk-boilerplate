import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      'sodium-universal': fileURLToPath(new URL('./src/sodium-shim.ts', import.meta.url)),
    },
  },
});
