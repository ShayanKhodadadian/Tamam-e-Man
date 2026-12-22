import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Dual-target static Pages plugin:
 * 1. In `vite dev`, serves `app.html` at `/` cleanly so HMR works normally.
 * 2. In `vite build`, builds `app.html` -> `dist/index.html`, copies static media
 *    (`audio/`, `images/`, `favicon.svg`, `_redirects`) into `dist/` (for Cloudflare Workers & preview),
 *    AND syncs built `index.html`, `404.html`, `assets/`, `.nojekyll` to the repo root so
 *    GitHub Pages works immediately under BOTH `Deploy from a branch (main / root)` AND `GitHub Actions`!
 */
function dualPagesOutputPlugin(): Plugin {
  const rootDir = __dirname;
  const distDir = path.resolve(rootDir, 'dist');

  return {
    name: 'dual-pages-output',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/' || req.url === '/index.html') {
          req.url = '/app.html';
        }
        next();
      });
    },
    closeBundle() {
      const builtAppHtml = path.join(distDir, 'app.html');
      const builtIndexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(builtAppHtml)) {
        fs.renameSync(builtAppHtml, builtIndexHtml);
      }

      if (!fs.existsSync(builtIndexHtml)) return;

      // 1. Copy static media into dist/ so `vite preview` and Cloudflare Workers (`dist/`) are 100% self-contained
      for (const dirName of ['audio', 'images']) {
        const srcDir = path.join(rootDir, dirName);
        const dstDir = path.join(distDir, dirName);
        if (fs.existsSync(srcDir)) {
          fs.cpSync(srcDir, dstDir, { recursive: true, force: true });
        }
      }
      for (const fileName of ['favicon.svg', '_redirects']) {
        const srcFile = path.join(rootDir, fileName);
        if (fs.existsSync(srcFile)) {
          fs.copyFileSync(srcFile, path.join(distDir, fileName));
        }
      }
      fs.copyFileSync(builtIndexHtml, path.join(distDir, '404.html'));
      fs.writeFileSync(path.join(distDir, '.nojekyll'), '');

      // 2. Sync built entry & hashed assets to repo root for GitHub Pages (`main` / root)
      const rootAssetsDir = path.join(rootDir, 'assets');
      if (fs.existsSync(rootAssetsDir)) {
        fs.rmSync(rootAssetsDir, { recursive: true, force: true });
      }
      const distAssetsDir = path.join(distDir, 'assets');
      if (fs.existsSync(distAssetsDir)) {
        fs.cpSync(distAssetsDir, rootAssetsDir, { recursive: true, force: true });
      }
      fs.copyFileSync(builtIndexHtml, path.join(rootDir, 'index.html'));
      fs.copyFileSync(builtIndexHtml, path.join(rootDir, '404.html'));
      fs.writeFileSync(path.join(rootDir, '.nojekyll'), '');
    },
  };
}

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [react(), tailwindcss(), dualPagesOutputPlugin()],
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
    modulePreload: {
      resolveDependencies: (_url, deps) =>
        deps.filter((d) => !d.includes('vendor-three-core') && !d.includes('vendor-r3f')),
    },
    rollupOptions: {
      input: path.resolve(__dirname, 'app.html'),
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
