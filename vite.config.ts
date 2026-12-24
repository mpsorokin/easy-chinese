import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { minimal2023Preset } from '@vite-pwa/assets-generator/config';
import {
  COURSE_LEVEL,
  journeyPath,
  levelCharsPath,
  vocabularyPath,
} from './src/shared/config/paths.ts';
import { classLessonSummary } from './scripts/vite-class-summary.ts';

// Shown on the account page (src/shared/config/appVersion.ts); bumped by the post-commit hook.
const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as {
  version: string;
};

const PAPER = '#f7f2e8'; // --paper in src/app/styles/base.css

const SCREENSHOT_LABELS = {
  home: 'Home: the current lesson, daily streak',
  journey: 'The HSK 1 journey: learn, practice and review step by step',
  write: 'Copybook: stroke order and a practice grid for each character',
};

// Manifest URLs are relative: they resolve against the manifest's own address, so they
// keep working when GitHub Pages builds with `--base /<repo>/` (.github/workflows/ci.yml).
const relative = (path: string) => path.replace(/^\//, '');

// Long-press menu entry of the app icon; its icon is made by `npm run shortcut-icons`.
const shortcut = (name: string, path: string, icon: string) => ({
  name,
  url: relative(path),
  icons: [
    { src: `shortcuts/${icon}.png`, sizes: '192x192', type: 'image/png' },
  ],
});

// Manifest entry of one image made by `npm run screenshots` (scripts/screenshots.ts).
const screenshot = (
  name: keyof typeof SCREENSHOT_LABELS,
  form_factor: 'narrow' | 'wide',
) => ({
  src: `screenshots/${name}-${form_factor}.webp`,
  sizes: form_factor === 'narrow' ? '780x1688' : '1280x1000',
  type: 'image/webp',
  form_factor,
  label: SCREENSHOT_LABELS[name],
});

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
    classLessonSummary(),
    react(),
    // React Compiler memoizes components and hooks at build time, so the code needs no
    // hand-written memo/useMemo/useCallback for render performance.
    babel({ presets: [reactCompilerPreset()] }),
    VitePWA({
      registerType: 'autoUpdate',
      // Registered from src/app/main.tsx, which also checks for updates (appUpdates.ts).
      injectRegister: false,
      // PNG icons, favicon.ico and apple-touch-icon are generated from icon.svg at build
      // time and injected into the manifest and index.html.
      pwaAssets: {
        image: 'public/icon.svg',
        preset: iconPreset,
        injectThemeColor: false, // index.html sets the browser color from the active theme.
      },
      manifest: {
        name: 'Easy Chinese',
        short_name: 'Easy Chinese', // 12 characters: fits under a home-screen icon
        lang: 'en',
        // No `id`: it resolves against the origin, not the manifest, so './' would be shared
        // with every other app on the same github.io. The default is start_url (/easy-chinese/).
        description:
          'Learn to write Chinese characters stroke by stroke: an HSK 1 course, a copybook, vocabulary and printable worksheets.',
        categories: ['education'],
        display: 'standalone',
        // No orientation lock: on a tablet with a stylus, landscape can be the better fit.
        theme_color: PAPER,
        background_color: PAPER,
        // Long-press menu of the app icon. Labels match the app's own (src/shared/i18n/en.ts).
        shortcuts: [
          shortcut('Continue', journeyPath(COURSE_LEVEL), 'continue'),
          shortcut(
            'Free writing',
            levelCharsPath(COURSE_LEVEL, 'write'),
            'write',
          ),
          shortcut('My Vocabulary', vocabularyPath, 'vocabulary'),
        ],
        // Chrome's richer install dialog. .webp is not precached (globIgnores), so the
        // images cost nothing offline.
        screenshots: [
          screenshot('home', 'narrow'),
          screenshot('journey', 'narrow'),
          screenshot('write', 'narrow'),
          screenshot('home', 'wide'),
          screenshot('write', 'wide'),
        ],
      },
      workbox: {
        importScripts: ['reminders.js'],
        // Take control of the page on the very first visit, not only after a reload, so
        // lazy pages load offline right away (e2e/offline.spec.ts). autoUpdate only sets
        // skipWaiting; the page and the precache come from the same build, so it is safe.
        clientsClaim: true,
        // Precached on install, so the app works offline right away: app shell, all pages
        // and every stroke-data pack (public/hanzi/pack-*.json) the copybook needs.
        // No `webmanifest` here: the plugin adds manifest.webmanifest itself, and a second entry
        // with another revision makes Workbox throw while the SW loads, so nothing is cached.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json}'],
        // The Supabase SDK is only for people who sign in. The art (~2.3 MB) and the PDF code (pdf-lib, ~420 KB, and the worksheet and lesson
        // results builders) would triple the install; they are cached the first time they
        // are used instead (runtimeCaching).
        globIgnores: [
          '**/*.webp',
          '**/supabase-sdk-*.js',
          '**/pdf-lib-*.js',
          '**/worksheetPdf-*.js',
          '**/resultsPdf-*.js',
        ],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.endsWith('.webp'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'art',
              // Well above the number of pictures: a changed one is cached under a new
              // name next to the old, and past the limit the oldest are dropped.
              expiration: { maxEntries: 300, purgeOnQuotaError: true },
            },
          },
          {
            urlPattern: ({ url }) =>
              /\/(pdf-lib|worksheetPdf|resultsPdf)-[^/]+\.js$/.test(
                url.pathname,
              ),
            handler: 'CacheFirst',
            options: {
              cacheName: 'pdf',
              expiration: { maxEntries: 8 },
            },
          },
          {
            urlPattern: ({ url, sameOrigin }) =>
              sameOrigin && /\/supabase-sdk-[^/]+\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'supabase',
              expiration: { maxEntries: 2 },
            },
          },
        ],
      },
    }),
  ],
  define: { __APP_VERSION__: JSON.stringify(version) },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // The Python environments and models of the story voices: tens of thousands of files.
  server: {
    watch: { ignored: ['**/melotts/**', '**/tts-comparison/**'] },
  },
  build: {
    // Raster images stay separate files: inlined as base64 into CSS they are copied once per
    // url() (lesson.css uses hills.webp three times) and cannot be cached on their own.
    // Small SVG icons are still inlined.
    assetsInlineLimit: (file) => (file.endsWith('.webp') ? false : undefined),
    rollupOptions: {
      output: {
        // React and the router change only with a dependency update. In their own chunk
        // they keep their hash across content releases, so an installed app's service
        // worker does not download them again with every new lesson.
        // pdf-lib and its dependencies get one named chunk: the worksheet and the lesson
        // results both load it, and the service worker leaves it out of the precache by name.
        manualChunks: (id) => {
          if (
            /[\\/]node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/.test(
              id,
            )
          )
            return 'vendor';
          if (
            /[\\/]node_modules[\\/](pdf-lib|@pdf-lib[\\/][^\\/]+|pako)[\\/]/.test(
              id,
            )
          )
            return 'pdf-lib';
          // Named, so the service worker can leave it out of the precache. Not just
          // 'supabase': the app's own shared/api/supabase.ts becomes a chunk of that name,
          // and the app does not start without it.
          if (/[\\/]node_modules[\\/]@supabase[\\/]/.test(id))
            return 'supabase-sdk';
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/shared/lib/test/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/shared/lib/test/**',
        'src/**/*.css',
        'src/**/index.ts',
        'src/**/@x/**',
        'src/entities/course/data/**',
        'src/entities/story/data/**',
      ],
      thresholds: {
        statements: 70,
        branches: 75,
        functions: 70,
        lines: 70,
      },
    },
  },
});
