import { defineConfig } from 'vite';
import { cp, copyFile, mkdir } from 'node:fs/promises';

function copyLegacyRuntime() {
  return {
    name: 'copy-legacy-runtime',
    async closeBundle() {
      await mkdir('dist/vendor', { recursive: true });
      await Promise.all([
        copyFile('cars.js', 'dist/cars.js'),
        copyFile('game.js', 'dist/game.js'),
        copyFile('f40-3d.js', 'dist/f40-3d.js'),
        copyFile('vendor/three.min.js', 'dist/vendor/three.min.js'),
        cp('assets', 'dist/assets', { recursive: true }),
      ]);
    },
  };
}

export default defineConfig({
  plugins: [copyLegacyRuntime()],
  server: { host: '127.0.0.1', port: 4173 },
  build: { target: 'es2022' },
  test: { environment: 'node', include: ['tests/unit/**/*.test.js'] },
});
