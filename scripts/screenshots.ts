// Screenshots for the web app manifest (the richer install dialog in Chrome).
// Run after a build: `npm run build && npm run screenshots`. Writes public/screenshots/*.webp;
// commit them, and keep their names and sizes in sync with `screenshots` in vite.config.ts.
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { preview } from 'vite';
import {
  COURSE_LEVEL,
  journeyPath,
  selectionWritePath,
} from '../src/shared/config/paths.ts';

const OUT = 'public/screenshots';

// A learner a few days in, so the pages are not empty. Keys without the 'hanzi:' prefix.
const today = new Date().toISOString().slice(0, 10);
const written = (best: number) => ({
  best,
  attempts: 2,
  mistakes: 1,
  lastAt: 1,
});
const storage: Record<string, unknown> = {
  theme: 'light',
  progress: {
    version: 2,
    chars: { 你: written(3), 好: written(3), 我: written(2), 是: written(2) },
    lessons: {},
    daily: { day: today, streak: 4 },
  },
  vocabulary: { 你好: 'known', 我: 'known', 是: 'learning' },
};

type Shot = { name: string; path: string };
const narrow: Shot[] = [
  { name: 'home-narrow', path: '/' },
  { name: 'journey-narrow', path: journeyPath(COURSE_LEVEL) },
  {
    name: 'write-narrow',
    path: selectionWritePath(COURSE_LEVEL, ['你', '好']),
  },
];
const wide: Shot[] = [
  { name: 'home-wide', path: '/' },
  { name: 'write-wide', path: selectionWritePath(COURSE_LEVEL, ['你', '好']) },
];

const server = await preview({ preview: { port: 4174, strictPort: true } });
const origin = 'http://localhost:4174';
const browser = await chromium.launch();
await mkdir(OUT, { recursive: true });

async function capture(
  shots: Shot[],
  viewport: { width: number; height: number },
  scale: number,
) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: scale,
    colorScheme: 'light',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  await context.addInitScript((seed) => {
    // Signed in (SESSION_KEY of src/shared/api), or every page would be the login.
    localStorage.setItem(
      'easy-chinese-auth',
      JSON.stringify({ user: { id: 'demo', email: 'demo@example.com' } }),
    );
    for (const [key, value] of Object.entries(seed))
      localStorage.setItem(`hanzi:${key}`, JSON.stringify(value));
  }, storage);
  const page = await context.newPage();
  for (const { name, path } of shots) {
    await page.goto(origin + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500); // let the stroke data draw
    const png = await page.screenshot();
    const file = `${OUT}/${name}.webp`;
    await sharp(png).webp({ quality: 82 }).toFile(file);
    const { width, height } = await sharp(file).metadata();
    console.log(`${file} ${width}x${height}`);
  }
  await context.close();
}

try {
  await capture(narrow, { width: 390, height: 844 }, 2);
  await capture(wide, { width: 1280, height: 1000 }, 1);
} finally {
  await browser.close();
  await new Promise<void>((resolve) =>
    server.httpServer.close(() => resolve()),
  );
}
