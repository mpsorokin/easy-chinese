// The checks a known word goes through on its way to Mastered: each opens some hours after
// the word reached the status before it. The numbers are also in private.checks_ready
// (supabase/migrations/*_word_checks.sql), which decides about the notification.
export const CHECK_STAGES = ['check1', 'check2', 'mastered'] as const;
export type CheckStage = (typeof CHECK_STAGES)[number];

export const CHECK_WAIT_HOURS: Record<CheckStage, number> = {
  check1: 168,
  check2: 168,
  mastered: 320,
};

// The words of one pool: no check starts with fewer, and more are split evenly.
export const CHECK_MIN = 6;
export const CHECK_MAX = 15;

// The local hour at which new pools are put together every day.
export const CHECK_HOUR = 9;
