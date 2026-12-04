// Type guards for checking data read from storage or files.

// A plain object (not null, not an array) whose properties can be checked one by one.
export const isRecord = (x: unknown): x is Record<string, unknown> =>
  x !== null && typeof x === 'object' && !Array.isArray(x);
