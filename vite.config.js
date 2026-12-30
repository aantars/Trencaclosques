import { defineConfig } from 'vite';
export default defineConfig({ base: './', build: { outDir: 'docs', target: 'es2020', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 } });
