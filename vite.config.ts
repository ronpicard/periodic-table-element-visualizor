import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

// Production builds use the repo name as the GitHub Pages base path.
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/periodic-table-element-visualizor/' : '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    // Three.js loads on demand and cannot usefully be split further.
    chunkSizeWarningLimit: 900,
  },
  test: { environment: 'node' },
}));
