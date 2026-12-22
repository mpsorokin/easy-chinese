// Type guards for checking data read from storage or files.

// A plain object (not null, not an array) whose properties can be checked one by one.
export const isRecord = (x: unknown): x is Record<string, unknown> =>
  x !== null && typeof x === 'object' && !Array.isArray(x);

// A moment on the Date.now() scale.
export const isTime = (x: unknown): x is number =>
  typeof x === 'number' && Number.isFinite(x) && x >= 0;

// A whole number, zero or more: a count or an id.
export const isCount = (x: unknown): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x >= 0;
