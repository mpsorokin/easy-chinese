// Shared setup for the end-to-end tests: a fake speech engine, a seeded Math.random,
// localStorage seeding and helpers that answer quizzes and draw characters.
import { test as base, expect, type Page } from '@playwright/test';
import type { Question } from '@/entities/exercise/model/exercises.ts';
import { charPack } from '@/entities/hanzi/lib/charPack.ts';
import { t } from '@/shared/i18n/en.ts';

export { expect, t };

type Storage = Record<string, unknown>;

type Fixtures = {
  // Values written to localStorage (keys without the 'hanzi:' prefix) before the app loads.
  storage: Storage;
  // Seed of Math.random, so shuffled questions and options repeat between runs.
  seed: number;
  // How long the fake speech engine takes to "say" anything.
  speechMs: number;
  // Uncaught errors of the page. A test fails if any are left at its end.
  pageErrors: Error[];
};

// Runs in the page before any app code. Kept self-contained: it is serialized.
function initPage({
  storage,
  seed,
  speechMs,
}: Pick<Fixtures, 'storage' | 'seed' | 'speechMs'>) {
  // Seed only on the first load of the tab, so a reload keeps what the app saved.
  if (!sessionStorage.getItem('e2e:seeded')) {
    sessionStorage.setItem('e2e:seeded', '1');
    localStorage.clear();
    for (const [k, v] of Object.entries(storage))
      localStorage.setItem(
        `hanzi:${k}`,
        typeof v === 'string' ? v : JSON.stringify(v),
      );
  }

  let s = seed >>> 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = s;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };

  // Headless browsers have no voices; a fake engine "speaks" every utterance in `speechMs`.
  type Utterance = {
    onstart?: (() => void) | null;
    onend?: (() => void) | null;
    onerror?: ((e: { error: string }) => void) | null;
  };
  let queue: Utterance[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  const next = () => {
    const u = queue[0];
    synth.speaking = Boolean(u);
    if (!u) {
      timer = undefined;
      return;
    }
    u.onstart?.();
    timer = setTimeout(() => {
      queue.shift();
      u.onend?.();
      next();
    }, speechMs);
  };
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    onvoiceschanged: null,
    // No voices: the app then lets the browser pick one by `lang`
    // (a plain object can't be assigned to SpeechSynthesisUtterance.voice).
    getVoices: () => [],
    speak(u: Utterance) {
      queue.push(u);
      if (!timer) next();
    },
    cancel() {
      clearTimeout(timer);
      timer = undefined;
      const dropped = queue;
      queue = [];
      synth.speaking = false;
      for (const u of dropped) u.onerror?.({ error: 'interrupted' });
    },
    pause() {},
    resume() {},
    addEventListener() {},
    removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: synth,
  });
  if (!('SpeechSynthesisUtterance' in window)) {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: class {
        text: string;
        lang = '';
        rate = 1;
        pitch = 1;
        volume = 1;
        voice = null;
        constructor(text = '') {
          this.text = text;
        }
        addEventListener() {}
      },
    });
  }
}

export const test = base.extend<Fixtures>({
  storage: [{}, { option: true }],
  seed: [1, { option: true }],
  speechMs: [50, { option: true }],
  // oxlint-disable-next-line no-empty-pattern -- Playwright needs the braces
  pageErrors: async ({}, use) => use([]),
  page: async ({ page, storage, seed, speechMs, pageErrors }, use) => {
    page.on('pageerror', (error) => pageErrors.push(error));
    await page.addInitScript(initPage, { storage, seed, speechMs });
    await use(page);
    expect(pageErrors, 'uncaught errors of the page').toEqual([]);
  },
});

export const readStorage = <T = unknown>(page: Page, key: string) =>
  page.evaluate(
    (k) => JSON.parse(localStorage.getItem(`hanzi:${k}`) ?? 'null') as unknown,
    key,
  ) as Promise<T | null>;

type Sessions = {
  quiz: Record<string, { questions: Question[]; answers: unknown[] }>;
};

// A saved quiz round, so seeded rounds and generated ones alike have known answers.
export const quizSession = (questions: Question[]) => ({
  questions,
  answers: [],
  at: Date.now(),
});

// Questions of the round saved under `key` (saved after its first answer).
export async function savedQuestions(page: Page, key: string) {
  const s = await readStorage<Sessions>(page, 'sessions');
  return s?.quiz[key]?.questions;
}

// Answers the question on screen, rightly or not; returns whether it was right (null for
// a "Write the word" question, which is always written rightly and moved past).
export async function answer(page: Page, q: Question, right = true) {
  if (q.kind === 'choice') {
    const k = right ? q.answer : (q.answer + 1) % q.options.length;
    await page.locator('.quiz-option').nth(k).click();
  } else if (q.kind === 'build') {
    const used = new Set<number>();
    const wanted = q.blanks.map((b) => q.cells[b] ?? '');
    if (!right) wanted.reverse();
    for (const cell of wanted) {
      let k = q.tiles.findIndex((tile, j) => tile === cell && !used.has(j));
      if (k < 0) k = q.tiles.findIndex((_, j) => !used.has(j));
      used.add(k);
      await page.locator('.quiz-tile').nth(k).click();
    }
  } else {
    await writeWord(page, q.answer);
    await page.getByRole('button', { name: t.nextArrow }).click();
    return null;
  }
  const status = page.getByRole('status').filter({ hasText: /Correct!|Not/ });
  // A tile question built wrong in reverse may still be right (e.g. 妈妈).
  await expect(status).toBeVisible();
  return (await status.textContent())?.includes(t.quizRight) ?? false;
}

// Moves on after the feedback: a wrong answer waits for "Next ›", a right one auto-advances.
export async function goOn(
  page: Page,
  wasRight: boolean | null,
  manual = false,
) {
  if (wasRight === null) return;
  if (!wasRight || manual)
    await page.getByRole('button', { name: t.nextArrow }).click();
}

// Answers a whole round; `rights[i]` says whether question i is answered rightly
// (default: all right). The questions are read from the saved session; pass `seeded` for a
// round seeded with no answers: the page drops such a round from storage as soon as it
// opens (sessionStore.ts keeps a round once it has an answer), so it cannot be read back.
export async function answerRound(
  page: Page,
  key: string,
  {
    rights,
    manual = false,
    seeded,
  }: { rights?: boolean[]; manual?: boolean; seeded?: Question[] } = {},
) {
  let questions = seeded ?? (await savedQuestions(page, key));
  if (!questions) throw new Error(`no saved round under ${key}`);
  for (let i = 0; i < questions.length; i++) {
    await expect(
      page.getByText(t.stepOfTotal(i + 1, questions.length), { exact: true }),
    ).toBeVisible();
    const q = questions[i];
    if (!q) break;
    const right = await answer(page, q, rights?.[i] ?? true);
    await goOn(page, right, manual);
    questions = (await savedQuestions(page, key)) ?? questions;
  }
}

type StrokeData = { strokes: string[]; medians: [number, number][][] };

// Draws a character in the hanzi-writer cell along its stroke medians, the way a finger
// would. Maps character space (0..1024 × -124..900, y up) to the cell like hanzi-writer's
// Positioner does. `steps` mouse events lead to each point of a median: more draw slower.
export async function drawCharacter(page: Page, char: string, steps = 1) {
  const pack = (await (
    await page.request.get(`/hanzi/${charPack(char)}`)
  ).json()) as Record<string, StrokeData>;
  const data = pack[char];
  if (!data) throw new Error(`drawCharacter: no stroke data for ${char}`);
  const svg = page.locator('.writer-host svg').first();
  await expect(svg).toBeVisible();
  // Mouse events only reach what is on screen: center the cell first.
  await svg.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const box = await svg.boundingBox();
  if (!box) throw new Error('drawCharacter: no writer cell');
  const pad = Math.round(box.height * 0.06);
  const scale = Math.min(
    (box.width - 2 * pad) / 1024,
    (box.height - 2 * pad) / 1024,
  );
  const xOffset = pad + (box.width - 2 * pad - 1024 * scale) / 2;
  const yOffset = 124 * scale + pad + (box.height - 2 * pad - 1024 * scale) / 2;
  const toScreen = ([x, y]: [number, number]) => ({
    x: box.x + xOffset + x * scale,
    y: box.y + (box.height - yOffset) - y * scale,
  });
  for (const median of data.medians) {
    const points = median.map(toScreen);
    const [first, ...rest] = points;
    if (!first) continue;
    await page.mouse.move(first.x, first.y);
    await page.mouse.down();
    for (const p of rest) await page.mouse.move(p.x, p.y, { steps });
    await page.mouse.up();
    // hanzi-writer checks the stroke and animates it into place before the next one.
    await page.waitForTimeout(60);
  }
}

// Writes the copybook's open character through all its steps, up to the summary.
export async function writeCopybookChar(page: Page, char: string, steps = 1) {
  const copybook = page.getByRole('region', { name: t.copybook });
  for (let i = 1; i <= 8; i++) {
    await expect(copybook.getByText(t.stepOf(i, 8))).toBeVisible();
    await drawCharacter(page, char, steps);
  }
}

export const quizCounter = (page: Page) =>
  page.locator('.quiz-top > span:not(.meter)');

// Answers a round the app generated itself, every question rightly but the first. Nothing
// on the page gives the answer away before a pick, so the first question is answered
// blindly; after it the round (with its answers) is in the saved session.
export async function answerGeneratedRound(page: Page, key: string) {
  const counter = quizCounter(page);
  await expect(counter).toHaveText(/^1 \/ \d+$/);
  const total = Number((await counter.textContent())?.split('/')[1]);

  // A round with "Write the word" questions is saved before its first answer.
  let qs = await savedQuestions(page, key);
  let from = 0;
  if (!qs) {
    while (!qs) {
      await page
        .locator('.quiz-option:enabled, .quiz-tile:enabled')
        .first()
        .click();
      qs = await savedQuestions(page, key);
    }
    const status = page.getByRole('status').filter({ hasText: /Correct!|Not/ });
    await goOn(
      page,
      (await status.textContent())?.includes(t.quizRight) ?? false,
    );
    from = 1;
  }

  for (let i = from; i < total; i++) {
    await expect(counter).toHaveText(t.stepOfTotal(i + 1, total));
    const q = qs[i];
    if (!q) throw new Error(`no question ${i}`);
    await goOn(page, await answer(page, q));
  }
  await expect(page.locator('.result-stats dd').first()).toHaveText(
    new RegExp(`/ ${total}$`),
  );
  return total;
}

// Writes a word in the word-writing practice (a quiz's "Write the word" or the vocabulary
// page) until it is done: its characters in turn, pass after pass.
export async function writeWord(page: Page, word: string) {
  const chars = [...word];
  const writer = page.locator('.quiz-write .writer-host svg');
  // The writing cell's code loads on demand, so the cell appears just after the question.
  await expect(writer).toBeVisible();
  for (let i = 0; i < chars.length * 10; i++) {
    if (!(await writer.isVisible())) return;
    await drawCharacter(page, chars[i % chars.length] ?? '');
    // The cell moves on to the next character (or pass) after a short pause.
    await page.waitForTimeout(300);
  }
  throw new Error(`writeWord: ${word} never finished`);
}
