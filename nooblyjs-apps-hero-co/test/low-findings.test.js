// The low findings of the 2026-11-23 audit (roadmap 8.7.16): a non-ASCII CSRF header is refused, not a 500 (S11); an
// unknown email and a wrong password get the same answer (S8); repeated wrong guesses are limited (S9).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startApp, cookieJar } from './helpers.js';

let t;
before(async () => { t = await startApp(); });
after(async () => { await t?.close(); });

test('a CSRF header of the same length in characters but not in bytes is a 403, not a 500 (S11)', async () => {
  const jar = cookieJar();
  await t.get('/', { jar });
  const token = jar.get('noobly.csrf');
  assert.ok(token, 'the page set the CSRF cookie');
  const sent = 'é'.repeat(token.length); // same character count, twice the bytes
  const res = await t.post('/api/v1/auth/signup', { body: { name: 'Mallory', email: 'nobody@example.test', password: 'a long enough password 1', team: 'M team', marketing: false, terms: true }, headers: { 'x-csrf-token': sent }, jar });
  assert.equal(res.status, 403, res.text);
  assert.equal(res.json?.error?.code, 'csrf');
});

test('an unknown email and a wrong password get the same answer (S8)', async () => {
  const unknown = await t.post('/services/authservice/api/login', { body: { email: `nobody-${Date.now()}@example.test`, password: 'wrong-password-1' }, headers: { origin: t.base } });
  const wrong = await t.post('/services/authservice/api/login', { body: { email: 'stevie@exclusivity.life', password: 'wrong-password-1' }, headers: { origin: t.base } });
  assert.equal(unknown.status, 401);
  assert.equal(wrong.status, 401);
  assert.deepEqual(unknown.json, wrong.json, 'the same body, so the answer does not say which emails exist');
});

test('repeated wrong guesses from one address are limited (S9)', async () => {
  let last;
  for (let i = 0; i < 12; i++) {
    last = await t.post('/services/authservice/api/login', { body: { email: 'stevie@exclusivity.life', password: `wrong-${i}-password` }, headers: { origin: t.base } });
  }
  assert.equal(last.status, 429);
});

test('a person holds five event streams open, not six, and a closed one frees its place (S12)', async () => {
  const controllers = [];
  const open = () => {
    const controller = new AbortController();
    controllers.push(controller);
    return fetch(`${t.base}/api/v1/events`, { headers: { 'x-dev-person': 'stevie' }, signal: controller.signal });
  };
  try {
    for (let i = 0; i < 5; i++) assert.equal((await open()).status, 200);
    assert.equal((await open()).status, 429, 'the sixth is refused');
    controllers[0].abort();
    await new Promise((resolve) => setTimeout(resolve, 300));
    assert.equal((await open()).status, 200, 'a closed stream frees its place');
  } finally {
    controllers.forEach((c) => c.abort());
  }
});
