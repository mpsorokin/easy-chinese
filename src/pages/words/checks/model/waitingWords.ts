import type { CheckStage } from '@/shared/config/index.ts';

// The list of the words that wait for a stage, opened from the top of the page.
export const waitingWordsId = (stage: CheckStage) => `checks-${stage}-words`;
