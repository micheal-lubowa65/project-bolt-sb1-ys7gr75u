import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
  ],

  optimizeDeps: {
    include: ['lucide-react'],
  },

  server: {
    host: true,
  },

  // ⭐ IMPORTANT PART
  build: {
    rollupOptions: {
      plugins: [
        visualizer({
          filename: './dist/stats.html', // force location
          open: false,
          gzipSize: true,
          brotliSize: true,
        }),
      ],
    },
  },
});
