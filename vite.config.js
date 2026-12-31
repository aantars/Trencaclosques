import { defineConfig } from 'vite'; import fs from 'fs';
const { version } = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url))); // se ve en el juego, arriba a la izquierda
export default defineConfig({ base: './', define: { __VERSION__: JSON.stringify(version) }, build: { outDir: 'dist', target: 'es2020', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 } });
