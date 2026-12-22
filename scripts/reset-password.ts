// Run by the owner: npm run reset-password -- student@example.com
// Gives the account a new random password and prints it, to be passed on to the learner.
// Needs SUPABASE_SECRET_KEY in .env.local (see .env.example).
import { randomInt } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

// No characters that look alike: the password is retyped by hand.
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789';
const group = () =>
  Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join('');

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const email = process.argv[2]?.trim().toLowerCase();
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!email) fail('Usage: npm run reset-password -- student@example.com');
if (!url || !key)
  fail('Set VITE_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local');

const { admin } = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
}).auth;

async function findUser() {
  const perPage = 200;
  for (let page = 1; ; page++) {
    const { data, error } = await admin.listUsers({ page, perPage });
    if (error) fail(`Could not read the accounts: ${error.message}`);
    const user = data.users.find((u) => u.email?.toLowerCase() === email);
    if (user || data.users.length < perPage) return user;
  }
}

const user = await findUser();
if (!user) fail(`No account with the email ${email}`);

const password = [group(), group(), group(), group()].join('-');
const { error } = await admin.updateUserById(user.id, { password });
if (error) fail(`Could not change the password: ${error.message}`);
console.log(`New password of ${email}: ${password}`);
