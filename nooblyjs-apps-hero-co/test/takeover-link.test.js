// No takeover through Google (roadmap 8.7.9, S3): a password account whose address was never verified is not linked
// to a verified Google address with its password still working. The password ends and its sessions with it.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { startApp, cookieJar } from './helpers.js';
import { GOOGLE_START, GOOGLE_CALLBACK } from '../src/platform/auth.js';

const require = createRequire(import.meta.url);
let t;
let core;

before(async () => {
  t = await startApp({ config: { authType: 'google' } });
  core = require('nooblyjs-core').authservice('file', { instanceName: 'nooblyjs-cloud', dataDir: path.join(t.dataDir, 'auth') });
});
after(async () => { await t?.close(); });

async function signInWithGoogle(user) {
  const jar = cookieJar();
  const start = await t.get(GOOGLE_START, { jar });
  const authorize = new URL(start.location);
  const chosen = await t.post('/dev/google/o/oauth2/v2/auth', { form: { user, redirect_uri: authorize.searchParams.get('redirect_uri'), state: authorize.searchParams.get('state') } });
  const back = new URL(chosen.location);
  return t.get(back.pathname + back.search, { jar });
}

test('an unverified password account is ended before a verified Google address links to it', async () => {
  // The mock Google's g-2001 is grace@google-mock.dev. Someone else signed that address up with their own password.
  const email = 'grace@google-mock.dev';
  const attackerPassword = 'attackers-password-for-grace-1';
  await core.createUser({ email, fullName: 'Grace', password: attackerPassword, role: 'user' });
  const before = await t.accounts.createPerson({ name: 'Grace', email, signedUpWith: 'email' });
  assert.ok(!before.emailVerifiedAt, 'the account is not verified');

  const res = await signInWithGoogle('g-2001');
  assert.equal(res.status, 303, res.text);
  const linked = await t.accounts.getPerson(before.id);
  assert.equal(linked.googleId, 'g-2001', 'the Google identity is linked');
  assert.ok(linked.emailVerifiedAt, 'Google has verified the address');
  assert.ok((linked.sessionEpoch ?? 0) > (before.sessionEpoch ?? 0), 'the sessions of the password account are ended');
  assert.equal(await core.authenticateUser(email, attackerPassword).catch(() => null), null, 'the password no longer works');
});
