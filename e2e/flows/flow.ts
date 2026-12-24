// Records a flow: the setup of the e2e tests, with a voice of a natural length, a visible
// pointer and pauses to look at the screen.
import type { Page } from '@playwright/test';
import { test as base } from '../fixtures.ts';

export * from '../fixtures.ts';

// Time to take in what has just changed on the screen.
export const look = (page: Page, ms = 900) => page.waitForTimeout(ms);

// The title of the video, over the page it starts on.
export async function chapter(page: Page, title: string, description: string) {
  await page.screencast.showChapter(title, { description, duration: 1800 });
  await look(page, 2000);
}

export const test = base.extend({
  speechMs: 1200,
  page: async ({ page, isMobile }, use, testInfo) => {
    const size = page.viewportSize();
    if (!size) throw new Error('a flow needs a viewport');
    // The titles of the tests name the files. An encoder needs even sides.
    const even = (side: number) => side - (side % 2);
    await page.screencast.start({
      path: `flow-videos/${testInfo.project.name}/${testInfo.title}.webm`,
      size: { width: even(size.width), height: even(size.height) },
      quality: 95,
    });
    await page.screencast.showActions({
      cursor: isMobile ? 'none' : 'pointer',
      duration: 500,
      style: {
        title: 'display: none',
        point:
          'width: 28px; height: 28px; border-radius: 50%; background: rgba(200, 60, 40, .45)',
      },
    });
    await use(page);
    await look(page, 1200);
    await page.screencast.stop();
  },
});
