import { defineConfig } from 'vite';

// `base: './'` genera rutas relativas para que la carpeta `dist/` funcione
// en cualquier alojamiento estático, incluso en un subdirectorio
// (por ejemplo, GitHub Pages en https://usuario.github.io/repositorio/).
export default defineConfig({
  base: './',
  server: {
    port: 5173,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
});
