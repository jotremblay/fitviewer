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
        assetFileNames: 'assets/[name].[ext]',
        // Disable code splitting - VS Code webviews don't support dynamic imports
        // because import.meta.url returns vscode-webview:// URLs
        inlineDynamicImports: true,
      },
    },
    // Generate sourcemaps for debugging
    sourcemap: true,
    // Always minify for production
    minify: 'esbuild',
    // Single bundle will be ~1.5MB - acceptable for a webview
    chunkSizeWarningLimit: 2000,
  },
  // Base path for assets - will be replaced by webview URI
  base: './',
});
