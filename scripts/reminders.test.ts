import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { createPublicKey, verify } from 'node:crypto';
import { dailySlot, sender } from './reminders.ts';

const device = {
  endpoint: 'https://web.push.apple.com/endpoint',
  zone: 'Europe/Bucharest',
};
const start = Date.parse('2026-12-19T05:55:00Z');
const origin = 'https://app.example.org';
const minute = 60_000;
function setup(status = 201) {
  const db = new DatabaseSync(':memory:');
  const sent: Request[] = [];
  const send: typeof fetch = (url, init) => {
    sent.push(new Request(url, init));
    return Promise.resolve(new Response(null, { status }));
  };
  return { ...sender(db, origin, send), db, sent, send };
}

await test('fires once per local slot, across restarts, including 20:00 but never at 22:00', async () => {
  const app = setup();
  app.update({ ...device, action: 'enable' }, start);
  for (let h = 0; h < 24; h++) {
    const now = start + (5 + h * 60) * minute;
    await app.tick(now);
    await app.tick(now + 5000);
    const restarted = sender(app.db, origin, app.send);
    assert.equal(restarted.publicKey, app.publicKey);
    await restarted.tick(now + 10000);
    assert.equal(app.sent.length, Math.min(7, 1 + Math.floor(h / 2)));
  }
  await app.tick(start + 1445 * minute);
  assert.equal(app.sent.length, 8);
  app.update({ ...device, action: 'disable' }, start + 1446 * minute);
  await app.tick(start + 1565 * minute);
  assert.equal(app.sent.length, 8);
  app.db.close();
});

await test('one test after five minutes, even with daily disabled, and a valid VAPID signature', async () => {
  const app = setup();
  const test = { ...device, action: 'test' };
  const schedule = app.update(test, start);
  assert.deepEqual(schedule, { daily: false, testAt: start + 5 * minute });
  assert.deepEqual(app.update(test, start + minute), schedule);
  await app.tick(start + 5 * minute - 1);
  assert.equal(app.sent.length, 0);
  await app.tick(start + 5 * minute);
  await app.tick(start + 125 * minute);
  assert.equal(app.sent.length, 1);
  const auth = app.sent[0]!.headers.get('Authorization')!;
  const [header, claims, signature] = auth.slice(8).split(',')[0]!.split('.');
  const key = Buffer.from(app.publicKey, 'base64url');
  const pub = createPublicKey({
    format: 'jwk',
    key: {
      kty: 'EC',
      crv: 'P-256',
      x: key.subarray(1, 33).toString('base64url'),
      y: key.subarray(33).toString('base64url'),
    },
  });
  assert.ok(
    verify(
      'sha256',
      Buffer.from(header! + '.' + claims!),
      { key: pub, dsaEncoding: 'ieee-p1363' },
      Buffer.from(signature!, 'base64url'),
    ),
  );
  app.db.close();
});

await test('only accepts push providers, drops expired subscriptions and merges coincident sends', async () => {
  const app = setup(410);
  assert.equal(
    app.update(
      {
        ...device,
        action: 'enable',
        endpoint: 'https://other.invalid/example',
      },
      start,
    ),
    undefined,
  );
  assert.equal(
    app.update({ ...device, action: 'enable', zone: 'invalid' }, start),
    undefined,
  );
  app.update({ ...device, action: 'enable' }, start);
  app.update({ ...device, action: 'test' }, start);
  await app.tick(start + 5 * minute);
  await app.tick(start + 125 * minute);
  assert.equal(app.sent.length, 1);
  app.db.close();
});

await test('follows summer time and skips stale test alerts', async () => {
  assert.equal(
    dailySlot(Date.parse('2026-07-12T05:00:00Z'), device.zone),
    '2026-07-12 08:00',
  );
  const app = setup();
  app.update({ ...device, action: 'test' }, start);
  await app.tick(start + 30 * minute);
  assert.equal(app.sent.length, 0);
  app.db.close();
});
