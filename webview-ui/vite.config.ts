import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: resolve(__dirname, 'index.html'),
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name].[ext]',
        // Manual chunks for better code splitting
        manualChunks(id) {
          // MapLibre GL is the heaviest dependency (~700KB)
          if (id.includes('maplibre-gl')) {
            return 'maplibre';
          }
          // Recharts and D3 dependencies (~400KB)
          if (id.includes('recharts') || id.includes('d3-')) {
            return 'charts';
          }
          // React core
          if (id.includes('react') || id.includes('react-dom') || id.includes('scheduler')) {
            return 'react-vendor';
          }
        },
      },
    },
    // Generate sourcemaps for debugging
    sourcemap: true,
    // Always minify for production
    minify: 'esbuild',
    // MapLibre GL is ~800KB minified - unavoidable for WebGL mapping
    chunkSizeWarningLimit: 850,
  },
  // Base path for assets - will be replaced by webview URI
  base: './',
});
