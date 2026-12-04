// Observability (roadmap 8.7.12): one JSON line per request and per error on the standard streams, a request id on
// every response, and handlers for faults that escape a request. The lines carry the method, the path (never the query
// string, which can carry a token), the status and the time; never a cookie, a header value or a body.
import { randomUUID } from 'node:crypto';

/** One log line: `{ time, level, msg, ...fields }` as JSON. */
export function jsonLine(level, msg, fields = {}) {
  return JSON.stringify({ time: new Date().toISOString(), level, msg, ...fields });
}

/**
 * Express middleware: sets X-Request-Id (or keeps the id a proxy sent) and writes one access line when the response
 * ends. `write` takes a line (without its newline); by default it goes to stdout.
 */
// Silent under NODE_ENV=test unless ACCESS_LOG is set, so the test output stays readable.
const quietInTests = process.env.NODE_ENV === 'test' && !process.env.ACCESS_LOG;
const toStdout = (line) => (quietInTests ? undefined : process.stdout.write(`${line}\n`));

export function accessLog({ write = toStdout, now = () => Date.now() } = {}) {
  return (req, res, next) => {
    const incoming = req.get?.('x-request-id');
    const requestId = incoming && /^[\w.-]{1,128}$/.test(incoming) ? incoming : randomUUID();
    res.set('X-Request-Id', requestId);
    const started = now();
    res.on('finish', () => {
      write(jsonLine('info', 'request', {
        requestId,
        method: req.method,
        path: (req.originalUrl ?? req.url ?? '').split('?')[0],
        status: res.statusCode,
        ms: now() - started,
      }));
    });
    next();
  };
}

/** A fault with its stack, as one error line (no request data beyond the method and path). */
export function errorLine(err, { method, path, requestId } = {}) {
  return jsonLine('error', err?.message ?? String(err), {
    ...(requestId ? { requestId } : {}),
    ...(method ? { method } : {}),
    ...(path ? { path: String(path).split('?')[0] } : {}),
    stack: err?.stack ?? null,
  });
}

/**
 * Handlers for faults that escape a request: each is logged as an error line, then `onFault(exitCode)` runs (the app
 * stops and exits non-zero, so a restart policy starts it again). Returns a function that removes the handlers.
 */
export function installFaultHandlers({ onFault, write = (line) => process.stderr.write(`${line}\n`), proc = process } = {}) {
  let fired = false;
  const fault = (err) => {
    write(errorLine(err));
    if (fired) return;
    fired = true;
    onFault?.(1);
  };
  const onRejection = (reason) => fault(reason instanceof Error ? reason : new Error(String(reason)));
  const onException = (err) => fault(err);
  proc.on('unhandledRejection', onRejection);
  proc.on('uncaughtException', onException);
  return () => {
    proc.off('unhandledRejection', onRejection);
    proc.off('uncaughtException', onException);
  };
}
