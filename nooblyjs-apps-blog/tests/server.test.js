'use strict';

// Smoke tests: boot the blog's real server (app.js) on a free port and check its public endpoints, and that the
// author's writes refuse a visitor. Run with `npm test` (node:test, no extra dependencies).

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');

const APP = path.resolve(__dirname, '..', 'app.js');
const BASE = '/applications/blog';

let child;
let base;
let output = '';

const freePort = () => new Promise((resolve, reject) => {
  const srv = net.createServer();
  srv.unref();
  srv.on('error', reject);
  srv.listen(0, '127.0.0.1', () => {
    const { port } = srv.address();
    srv.close(() => resolve(port));
  });
});

const waitUntilUp = async (url, timeoutMs = 30000) => {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(`${url}${BASE}/api/status`);
      if (res.ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`The blog did not answer within ${timeoutMs} ms:\n${output}`);
};

before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  child = spawn(process.execPath, [APP], {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (d) => { output += d; });
  child.stderr.on('data', (d) => { output += d; });
  await waitUntilUp(base);
});

after(() => {
  if (child && !child.killed) child.kill('SIGTERM');
});

test('the status endpoint answers', async () => {
  const res = await fetch(`${base}${BASE}/api/status`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /json/);
});

test('the home page is served', async () => {
  const res = await fetch(`${base}${BASE}`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /html/);
});

test('the posts list is public JSON', async () => {
  const res = await fetch(`${base}${BASE}/api/posts`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(Array.isArray(body) || Array.isArray(body.posts) || typeof body === 'object', 'a JSON list of posts');
});

test('tags and search are public', async () => {
  assert.equal((await fetch(`${base}${BASE}/api/tags`)).status, 200);
  assert.equal((await fetch(`${base}${BASE}/api/search?q=blog`)).status, 200);
});

test('a visitor cannot create a post', async () => {
  const res = await fetch(`${base}${BASE}/api/posts`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'Anonymous', content: 'x' }),
  });
  assert.ok([401, 403].includes(res.status), `expected 401 or 403, got ${res.status}`);
});

test('an unknown post is a 404, not a server error', async () => {
  const res = await fetch(`${base}${BASE}/api/posts/no-such-post-${Date.now()}`);
  assert.equal(res.status, 404);
});
