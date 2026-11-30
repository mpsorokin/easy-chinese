import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { minimal2023Preset } from '@vite-pwa/assets-generator/config';

const PAPER = '#f7f2e8'; // --paper in src/styles/base.css

// The icon already has a full-bleed paper background with the glyph inside the maskable
// safe zone, so the padded variants (Android maskable, iOS home screen) need no extra padding.
const opaque = { padding: 0, resizeOptions: { background: PAPER } };
const iconPreset = {
  ...minimal2023Preset,
  maskable: { ...minimal2023Preset.maskable, ...opaque },
  apple: { ...minimal2023Preset.apple, ...opaque },
};

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      // PNG icons, favicon.ico and apple-touch-icon are generated from icon.svg at build
      // time and injected into the manifest and index.html.
      pwaAssets: {
        image: 'public/icon.svg',
        preset: iconPreset,
        injectThemeColor: false, // index.html sets the browser color from the active theme.
      },
      manifest: {
        name: 'Hanzi Copybook',
        short_name: 'Hanzi',
        lang: 'en',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: PAPER,
        background_color: PAPER,
      },
      workbox: {
        // Precached on install, so the app works offline right away: app shell, all pages
        // and every stroke-data file (public/hanzi/*.json) the copybook needs.
        // No `webmanifest` here: the plugin adds manifest.webmanifest itself, and a second entry
        // with another revision makes Workbox throw while the SW loads, so nothing is cached.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json}'],
        // The art (~2.3 MB) and the worksheet PDF code (pdf-lib, ~420 KB) would triple the
        // install; they are cached the first time they are used instead (runtimeCaching).
        globIgnores: ['**/*.webp', '**/worksheetPdf-*.js'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.endsWith('.webp'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'art',
              expiration: { maxEntries: 150 },
            },
          },
          {
            urlPattern: ({ url }) =>
              /\/worksheetPdf-[^/]+\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'pdf',
              expiration: { maxEntries: 4 },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // Raster images stay separate files: inlined as base64 into CSS they are copied once per
    // url() (lesson.css uses hills.webp three times) and cannot be cached on their own.
    // Small SVG icons are still inlined.
    assetsInlineLimit: (file) => (file.endsWith('.webp') ? false : undefined),
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.css',
        'src/**/index.ts',
        'src/**/@x/**',
        'src/entities/course/data/**',
      ],
    },
  },
});
