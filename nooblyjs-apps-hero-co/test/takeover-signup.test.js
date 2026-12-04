// No takeover through sign-up (roadmap 8.7.9, S4): a sign-up never replaces a core credential that hero-co did not
// make (an operator's, or one left by a failed sign-up). Someone who knows the password can still claim it.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { startApp } from './helpers.js';

const require = createRequire(import.meta.url);
let t;
let core;

before(async () => {
  t = await startApp();
  core = require('nooblyjs-core').authservice('file', { instanceName: 'nooblyjs-cloud', dataDir: path.join(t.dataDir, 'auth') });
});
after(async () => { await t?.close(); });

test('a sign-up cannot replace a credential with no person behind it', async () => {
  const email = 'operator-held@example.test';
  await core.createUser({ email, fullName: 'Held', password: 'the-owners-own-password-1', role: 'user' });
  const res = await t.post('/api/v1/auth/signup', {
    body: { name: 'Mallory', email, password: 'attackers-new-password-1', team: 'Mallory team', marketing: false, terms: true },
    headers: { origin: t.base },
  });
  assert.equal(res.status, 422, res.text);
  assert.equal(await t.accounts.findPersonByEmail(email), null, 'no person is made for it');
  assert.ok(await core.authenticateUser(email, 'the-owners-own-password-1'), 'the owner\'s password still works');
  assert.equal(await core.authenticateUser(email, 'attackers-new-password-1').catch(() => null), null);
});

test('someone who knows the password of a credential with no person can finish the sign-up', async () => {
  const email = 'failed-signup@example.test';
  await core.createUser({ email, fullName: 'Left', password: 'left-by-a-failed-signup-1', role: 'user' });
  const res = await t.post('/api/v1/auth/signup', {
    body: { name: 'Left Behind', email, password: 'left-by-a-failed-signup-1', team: 'Left team', marketing: false, terms: true },
    headers: { origin: t.base },
  });
  assert.equal(res.status, 201, res.text);
  assert.ok(await t.accounts.findPersonByEmail(email));
});
