// A random name of this browser, under which it counts its own attempts (charAttempts.ts).
// It says nothing about the device or its owner.
import { isDeviceId } from '@/entities/practice/model/charAttempts.ts';
import { appStore } from '@/shared/lib/index.ts';

const stored = appStore<{ device: string }>().key('device', (raw) =>
  isDeviceId(raw) ? raw : '',
);

const newId = () =>
  [...crypto.getRandomValues(new Uint32Array(2))]
    .map((n) => n.toString(36))
    .join('');

// Made on first use, and then always the same.
export function deviceId(): string {
  if (!stored.get()) stored.set(newId());
  return stored.get();
}
