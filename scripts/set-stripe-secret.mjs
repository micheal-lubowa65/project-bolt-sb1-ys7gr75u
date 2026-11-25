#!/usr/bin/env node
/**
 * Reads STRIPE_SECRET_KEY from .env and sets it as a Supabase Edge Function secret.
 * Usage: node scripts/set-stripe-secret.mjs
 */
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envText = readFileSync(resolve(root, '.env'), 'utf8');
const env = Object.fromEntries(
  envText
    .split('\n')
    .filter((l) => l.trim() && !l.trim().startsWith('#') && l.includes('='))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);

const secret = env.STRIPE_SECRET_KEY;
const token = env.SUPABASE_ACCESS_TOKEN;
const projectRef = 'tvsdkupxiwgcuneuzigf';

if (!secret) {
  console.error('Add STRIPE_SECRET_KEY=rk_live_... (or sk_live_...) to .env first.');
  process.exit(1);
}
if (!token) {
  console.error('Add SUPABASE_ACCESS_TOKEN to .env first.');
  process.exit(1);
}

const result = spawnSync(
  'supabase',
  ['secrets', 'set', `STRIPE_SECRET_KEY=${secret}`, '--project-ref', projectRef],
  {
    env: { ...process.env, SUPABASE_ACCESS_TOKEN: token },
    encoding: 'utf8',
  },
);

process.stdout.write(result.stdout || '');
process.stderr.write(result.stderr || '');
process.exit(result.status ?? 1);
