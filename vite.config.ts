import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Supports both GitHub Pages (any repo subpath via relative './' base)
// and Cloudflare Workers / Cloudflare Pages static assets seamlessly.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 850,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'vendor-three-core';
          if (id.includes('node_modules/@react-three/')) return 'vendor-r3f';
          if (
            id.includes('node_modules/motion/') ||
            id.includes('node_modules/framer-motion/') ||
            id.includes('node_modules/gsap/') ||
            id.includes('node_modules/lenis/')
          ) {
            return 'vendor-motion';
          }
          if (id.includes('node_modules/lucide-react/') || id.includes('node_modules/sonner/')) {
            return 'vendor-ui';
          }
        },
      },
    },
  },
});
