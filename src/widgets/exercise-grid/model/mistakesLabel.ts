import { t } from '@/shared/i18n/index.ts';

// How many of a lesson's mistakes wait: "3 pending", or "No mistakes yet".
export const mistakesStatus = (count: number) =>
  count ? t.mistakes.pending(count) : t.classNoMistakes;

// The accessible name of a link to a lesson's mistakes: "Mistakes: 3 pending".
export const mistakesLinkLabel = (count: number) =>
  `${t.classMistakes}: ${mistakesStatus(count)}`;
