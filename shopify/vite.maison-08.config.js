import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const local = path => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  publicDir: false,
  build: {
    outDir: local('./theme/assets'),
    emptyOutDir: false,
    minify: 'esbuild',
    lib: {
      entry: {
        'maison-08-viewer': local('./src/maison-08/viewer.js'),
        'maison-08-tower': local('./src/maison-08/tower-viewer.js'),
        'maison-08-residences': local('./src/maison-08/residence-viewer.js'),
      },
      formats: ['es'], fileName: (_, name) => name + '.js',
    },
    rollupOptions: {
      external: id => id === 'three',
      output: { chunkFileNames: 'maison-08-[name].js' },
    },
  },
});

