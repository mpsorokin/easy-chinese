// How often a character was written and with how many mistakes, so that the histories of two
// devices add up. Each device keeps a count of its own: of the same device the higher count
// is the later one, and different devices are added together. Pure data.
import { isCount, isRecord, mergeRecords } from '@/shared/lib/index.ts';

export type AttemptTotals = { attempts: number; mistakes: number };
export type AttemptEntry = [at: number, mistakes: number];
type DeviceCount = [attempts: number, mistakes: number];

// The attempts of a character as stored. `attempts` and `mistakes` are the totals over the
// other three; an entry with totals only was saved before attempts could be told apart.
export type AttemptHistory = AttemptTotals & {
  base?: AttemptTotals; // attempts made before they could be told apart, if any
  // Attempts one by one, oldest first, as they were kept before the counts per device.
  // Nothing is added any more: the list grew with every character written.
  log?: AttemptEntry[];
  devices?: Record<string, DeviceCount>; // by deviceId
};

type Parts = {
  base: AttemptTotals;
  log: readonly AttemptEntry[];
  devices: Readonly<Record<string, DeviceCount>>;
};

const NONE: AttemptTotals = { attempts: 0, mistakes: 0 };

const partsOf = (h: AttemptHistory | undefined): Parts => ({
  base: !h
    ? NONE
    : h.log || h.devices
      ? (h.base ?? NONE)
      : { attempts: h.attempts, mistakes: h.mistakes },
  log: h?.log ?? [],
  devices: h?.devices ?? {},
});

function history({ base, log, devices }: Parts): AttemptHistory {
  const counts = Object.values(devices);
  const mistakes = [...log, ...counts].reduce((sum, [, n]) => sum + n, 0);
  return {
    attempts:
      base.attempts + log.length + counts.reduce((sum, [n]) => sum + n, 0),
    mistakes: base.mistakes + mistakes,
    ...((log.length > 0 || counts.length > 0) && base.attempts > 0 && { base }),
    ...(log.length > 0 && { log: [...log] }),
    ...(counts.length > 0 && { devices }),
  };
}

// One more attempt, made on `device`.
export function addAttempt(
  prev: AttemptHistory | undefined,
  device: string,
  mistakes: number,
): AttemptHistory {
  const parts = partsOf(prev);
  const [attempts, before] = parts.devices[device] ?? [0, 0];
  return history({
    ...parts,
    devices: { ...parts.devices, [device]: [attempts + 1, before + mistakes] },
  });
}

// Attempts that cannot be told apart: the longer history stands for both.
function mergeBase(a: AttemptTotals, b: AttemptTotals): AttemptTotals {
  if (a.attempts !== b.attempts) return a.attempts > b.attempts ? a : b;
  return a.mistakes >= b.mistakes ? a : b;
}

const mergeCount = (a: DeviceCount, b: DeviceCount): DeviceCount =>
  a[0] > b[0] || (a[0] === b[0] && a[1] >= b[1]) ? a : b;

// The attempts of both devices, each once. The result is the same from either side, and
// merging again adds nothing.
export function mergeAttempts(
  a: AttemptHistory,
  b: AttemptHistory,
): AttemptHistory {
  const [x, y] = [partsOf(a), partsOf(b)];
  const log = new Map<number, number>();
  for (const [at, mistakes] of [...x.log, ...y.log])
    log.set(at, Math.max(log.get(at) ?? 0, mistakes));
  return history({
    base: mergeBase(x.base, y.base),
    log: [...log].sort((p, q) => p[0] - q[0]),
    devices: mergeRecords(x.devices, y.devices, mergeCount),
  });
}

const isPair = (x: unknown): x is [number, number] =>
  Array.isArray(x) && x.length === 2 && isCount(x[0]) && isCount(x[1]);

const isLog = (x: unknown): x is AttemptEntry[] =>
  Array.isArray(x) && x.length > 0 && x.every(isPair);

const isDevices = (x: unknown): x is Record<string, DeviceCount> =>
  isRecord(x) &&
  Object.keys(x).length > 0 &&
  Object.entries(x).every(([id, count]) => isDeviceId(id) && isPair(count));

export const isDeviceId = (x: unknown): x is string =>
  typeof x === 'string' && /^[a-z\d]{1,16}$/.test(x);

// Undefined without valid totals. When any other part is broken, only the totals stay.
export function normalizeAttempts(raw: unknown): AttemptHistory | undefined {
  if (!isRecord(raw)) return undefined;
  const { attempts, mistakes, base = NONE, log, devices } = raw;
  if (!isCount(attempts) || !isCount(mistakes)) return undefined;
  if (
    (log === undefined && devices === undefined) ||
    !(log === undefined || isLog(log)) ||
    !(devices === undefined || isDevices(devices)) ||
    !isRecord(base) ||
    !isCount(base.attempts) ||
    !isCount(base.mistakes)
  )
    return { attempts, mistakes };
  return history({
    base: { attempts: base.attempts, mistakes: base.mistakes },
    log: log ?? [],
    devices: devices ?? {},
  });
}
