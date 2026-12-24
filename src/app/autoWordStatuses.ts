// Keeps the statuses in My Vocabulary up with practice: once when the app starts, for what was
// practised before or on another device, and soon after every change of progress (an answer, a
// finished exercise, a sync or an import).
import {
  getProgress,
  loadSessions,
  progressValue,
} from '@/entities/practice/index.ts';
import { loadOptional } from '@/shared/lib/index.ts';

export const DELAY_MS = 500;

// Returns a function that stops it.
export function startAutoWordStatuses(): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  const run = async () => {
    timer = undefined;
    // Every lesson and story comes with these: the first page does not wait for them. Not
    // loaded (offline, or a build that is gone), the next change or start tries again.
    const loaded = await loadOptional(() =>
      Promise.all([
        import('@/app/earnedStatuses.ts'),
        import('@/entities/vocabulary/index.ts'),
        import('@/features/word-checks/index.ts'),
      ]),
    ).catch(() => undefined);
    if (!loaded || stopped) return;
    const [
      { earnedStatuses },
      { passWordChecks, raiseWordStatuses },
      { passedChecks },
    ] = loaded;
    raiseWordStatuses(earnedStatuses(getProgress(), loadSessions()));
    passWordChecks(passedChecks(getProgress()));
  };
  const plan = () => {
    timer ??= setTimeout(() => void run(), DELAY_MS);
  };

  const unsubscribe = progressValue.subscribe(plan);
  plan();
  return () => {
    stopped = true;
    clearTimeout(timer);
    unsubscribe();
  };
}
