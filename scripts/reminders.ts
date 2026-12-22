// Single-process Web Push sender for Easy Chinese. No payload, lesson data or accounts.
import {
  createPrivateKey,
  createPublicKey,
  generateKeyPairSync,
  sign,
} from 'node:crypto';
import { mkdirSync } from 'node:fs';
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { reminderHours } from '../src/shared/config/reminderHours.ts';

const minute = 60_000;
const maxAge = 5 * minute;
// A subscription its push service keeps refusing is dropped after this many sends in a
// row: three days of reminders, so a short fault of this server's own costs nobody theirs.
export const maxRefusals = 3 * reminderHours.length;
const providers = new Set([
  'https://web.push.apple.com',
  'https://fcm.googleapis.com',
  'https://updates.push.services.mozilla.com',
]);

function validEndpoint(raw: string) {
  if (!URL.canParse(raw) || raw.length > 2048) return false;
  const url = new URL(raw);
  return (
    !url.username &&
    !url.password &&
    !url.hash &&
    url.pathname !== '/' &&
    (providers.has(url.origin) ||
      /^https:\/\/[a-z0-9-]+\.notify\.windows\.com$/.test(url.origin))
  );
}

export function dailySlot(now: number, zone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)!.value;
  if (
    part('minute') !== '00' ||
    !reminderHours.some((h) => h === Number(part('hour')))
  )
    return '';
  return (
    [part('year'), part('month'), part('day')].join('-') +
    ' ' +
    part('hour') +
    ':00'
  );
}

// RFC 8292. Use Node's P-256 implementation and reuse the signed token per origin.
function vapid(db: DatabaseSync, subject: string) {
  db.exec(
    'CREATE TABLE IF NOT EXISTS identity (id INTEGER PRIMARY KEY, pem TEXT NOT NULL)',
  );
  const stored = db.prepare('SELECT pem FROM identity WHERE id=1').get();
  const key = stored
    ? createPrivateKey(String(stored.pem))
    : generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey;
  if (!stored)
    db.prepare('INSERT INTO identity VALUES (1, ?)').run(
      key.export({ type: 'pkcs8', format: 'pem' }),
    );
  const { x, y } = createPublicKey(key).export({ format: 'jwk' });
  const publicKey = Buffer.concat([
    Buffer.of(4),
    Buffer.from(x!, 'base64url'),
    Buffer.from(y!, 'base64url'),
  ]).toString('base64url');
  const tokens = new Map<string, { until: number; value: string }>();
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString('base64url');

  function authorization(endpoint: string, now: number) {
    const aud = new URL(endpoint).origin;
    const cached = tokens.get(aud);
    if (cached && cached.until > now) return cached.value;
    const exp = Math.floor(now / 1000) + 12 * 3600;
    const message =
      encode({ typ: 'JWT', alg: 'ES256' }) +
      '.' +
      encode({ aud, exp, sub: subject });
    const signature = sign('sha256', Buffer.from(message), {
      key,
      dsaEncoding: 'ieee-p1363',
    });
    const value =
      'vapid t=' +
      message +
      '.' +
      signature.toString('base64url') +
      ', k=' +
      publicKey;
    tokens.set(aud, { value, until: exp * 1000 - 60 * minute });
    return value;
  }
  return { publicKey, authorization };
}

export function sender(db: DatabaseSync, origin: string, send = fetch) {
  const identity = vapid(db, origin + '/');
  db.exec(`CREATE TABLE IF NOT EXISTS devices (
    endpoint TEXT PRIMARY KEY, zone TEXT NOT NULL, daily INTEGER NOT NULL,
    lastSlot TEXT NOT NULL, testAt INTEGER NOT NULL
  )`);
  // In a table of its own, so databases made before it need no migration.
  db.exec(`CREATE TABLE IF NOT EXISTS refusals (
    endpoint TEXT PRIMARY KEY, total INTEGER NOT NULL
  )`);
  const removeDevice = db.prepare('DELETE FROM devices WHERE endpoint=?');
  const accepted = db.prepare('DELETE FROM refusals WHERE endpoint=?');
  const refused = db.prepare(
    `INSERT INTO refusals VALUES (?, 1)
     ON CONFLICT (endpoint) DO UPDATE SET total = total + 1 RETURNING total`,
  );
  const remove = (endpoint: string) => {
    removeDevice.run(endpoint);
    accepted.run(endpoint);
  };
  const save = db.prepare(
    'INSERT OR REPLACE INTO devices VALUES (?, ?, ?, ?, ?)',
  );
  const find = db.prepare('SELECT * FROM devices WHERE endpoint=?');
  const count = db.prepare('SELECT count(*) AS total FROM devices');

  function update(input: unknown, now = Date.now()) {
    if (!input || typeof input !== 'object') return;
    const { endpoint, zone, action } = input as Record<string, unknown>;
    if (
      typeof endpoint !== 'string' ||
      !validEndpoint(endpoint) ||
      typeof zone !== 'string' ||
      zone.length > 80 ||
      typeof action !== 'string' ||
      !['status', 'enable', 'disable', 'test'].includes(action)
    )
      return;
    let slot;
    try {
      slot = dailySlot(now, zone);
    } catch {
      return;
    }
    const row = find.get(endpoint);
    if (!row && Number(count.get()?.total) >= 100) return;
    const daily = action === 'enable' || (action !== 'disable' && !!row?.daily);
    const pending = Number(row?.testAt ?? 0);
    // One outstanding test per subscription, independent of the daily switch.
    const testAt =
      pending && now - pending < maxAge
        ? pending
        : action === 'test'
          ? now + 5 * minute
          : 0;
    const last = row?.daily && zone === row.zone ? String(row.lastSlot) : slot;
    if (daily || testAt) save.run(endpoint, zone, Number(daily), last, testAt);
    else remove(endpoint);
    return { daily, testAt };
  }

  async function tick(now = Date.now()) {
    await Promise.all(
      db
        .prepare('SELECT * FROM devices')
        .all()
        .map(async (row) => {
          const endpoint = String(row.endpoint);
          const slot = row.daily ? dailySlot(now, String(row.zone)) : '';
          const dailyDue = !!slot && slot !== row.lastSlot;
          const testAt = Number(row.testAt);
          const testDue = testAt > 0 && testAt <= now;
          if (!dailyDue && !testDue) return;
          // Claim before I/O so an overlapping timer or restart cannot repeat this slot.
          if (row.daily || !testDue)
            save.run(
              endpoint,
              row.zone!,
              row.daily!,
              dailyDue ? slot : row.lastSlot!,
              testDue ? 0 : testAt,
            );
          else remove(endpoint);
          if (!dailyDue && now - testAt >= maxAge) return;
          try {
            const response = await send(endpoint, {
              method: 'POST',
              redirect: 'error',
              signal: AbortSignal.timeout(10_000),
              headers: {
                Authorization: identity.authorization(endpoint, now),
                TTL: '180',
                Urgency: 'high',
              },
            });
            await response.body?.cancel();
            if (response.status === 404 || response.status === 410)
              remove(endpoint);
            else if (response.ok) accepted.run(endpoint);
            else {
              console.warn('Push rejected', response.status);
              // 429 and 5xx are the push service's own trouble, not the subscription's.
              if (
                row.daily &&
                response.status < 500 &&
                response.status !== 429 &&
                Number(refused.get(endpoint)?.total) >= maxRefusals
              )
                remove(endpoint);
            }
          } catch {
            console.warn('Push delivery failed');
          }
        }),
    );
  }

  async function handle(req: IncomingMessage, res: ServerResponse) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.url !== '/reminders' || req.headers.origin !== origin) {
      res.writeHead(403).end();
      return;
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      res.writeHead(204).end();
      return;
    }
    if (
      req.method !== 'POST' ||
      req.headers['content-type'] !== 'application/json'
    ) {
      res.writeHead(400).end();
      return;
    }
    try {
      let body = '';
      for await (const chunk of req) {
        body += String(chunk);
        if (body.length > 4096) {
          res.writeHead(413).end();
          return;
        }
      }
      const request: unknown = JSON.parse(body);
      const result =
        request &&
        typeof request === 'object' &&
        'action' in request &&
        request.action === 'key'
          ? { publicKey: identity.publicKey }
          : update(request);
      if (!result) {
        res.writeHead(400).end();
        return;
      }
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(result));
    } catch {
      res.writeHead(400).end();
    }
  }
  const server = createServer((req, res) => {
    void handle(req, res);
  });
  return { server, update, tick, publicKey: identity.publicKey };
}

if (import.meta.main) {
  const origin = new URL(process.env.APP_ORIGIN || 'http://localhost:4173')
    .origin;
  const dir = process.env.REMINDER_DIR || join(homedir(), '.easy-chinese');
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const app = sender(new DatabaseSync(join(dir, 'reminders.sqlite')), origin);
  app.server.listen(Number(process.env.PORT || 8787), '127.0.0.1', () => {
    console.log('Reminder sender listening on loopback for', origin);
    void app.tick();
    setInterval(() => void app.tick(), 5000);
  });
}
