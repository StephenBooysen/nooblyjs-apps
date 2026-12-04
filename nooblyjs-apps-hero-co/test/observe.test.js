// Observability (roadmap 8.7.12): the access line carries no query string or header values; an error line carries the
// stack; a fault is logged once and hands its exit code on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { accessLog, errorLine, installFaultHandlers } from '../src/platform/observe.js';

function fakeRes() {
  const res = new EventEmitter();
  res.headers = {};
  res.statusCode = 200;
  res.set = (k, v) => { res.headers[k.toLowerCase()] = v; return res; };
  res.get = (k) => res.headers[k.toLowerCase()];
  return res;
}

test('one access line per response: method, path without the query, status, time and a request id', () => {
  const lines = [];
  let clock = 1000;
  const mw = accessLog({ write: (l) => lines.push(JSON.parse(l)), now: () => clock });
  const req = { method: 'GET', originalUrl: '/api/v1/session?token=secret', get: () => undefined };
  const res = fakeRes();
  mw(req, res, () => {});
  assert.match(res.get('x-request-id'), /^[0-9a-f-]{36}$/);
  clock = 1042;
  res.statusCode = 201;
  res.emit('finish');
  assert.equal(lines.length, 1);
  const [line] = lines;
  assert.deepEqual([line.level, line.msg, line.method, line.path, line.status, line.ms], ['info', 'request', 'GET', '/api/v1/session', 201, 42]);
  assert.equal(line.requestId, res.get('x-request-id'));
  assert.doesNotMatch(JSON.stringify(line), /secret/, 'the query string never reaches the log');
});

test('a request id a proxy sent is kept when it is well formed, and replaced when it is not', () => {
  const kept = fakeRes();
  accessLog({ write: () => {} })({ method: 'GET', originalUrl: '/', get: () => 'abc-123.req' }, kept, () => {});
  assert.equal(kept.get('x-request-id'), 'abc-123.req');
  const replaced = fakeRes();
  accessLog({ write: () => {} })({ method: 'GET', originalUrl: '/', get: () => 'bad value with spaces' }, replaced, () => {});
  assert.notEqual(replaced.get('x-request-id'), 'bad value with spaces');
});

test('an error line carries the message, the stack and the request, without the query string', () => {
  const err = new Error('boom');
  const line = JSON.parse(errorLine(err, { method: 'POST', path: '/x?code=1', requestId: 'r1' }));
  assert.deepEqual([line.level, line.msg, line.method, line.path, line.requestId], ['error', 'boom', 'POST', '/x', 'r1']);
  assert.match(line.stack, /boom/);
});

test('a fault is written once and hands its exit code to onFault', async () => {
  const proc = new EventEmitter();
  const written = [];
  const codes = [];
  const remove = installFaultHandlers({ onFault: (c) => codes.push(c), write: (l) => written.push(JSON.parse(l)), proc });
  proc.emit('unhandledRejection', new Error('first'));
  proc.emit('uncaughtException', new Error('second'));
  remove();
  assert.equal(written.length, 2, 'each fault is logged');
  assert.deepEqual(written.map((w) => w.msg), ['first', 'second']);
  assert.deepEqual(codes, [1], 'the process is told to stop once, with a failure code');
  assert.equal(proc.listenerCount('unhandledRejection'), 0, 'the handlers are removed');
});
