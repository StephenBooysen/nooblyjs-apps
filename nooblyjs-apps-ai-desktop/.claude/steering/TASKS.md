---
type: Steering
title: Implementation Tasks — LLM Project Desktop
description: 'Companion to: PRD.md · ARCHITECTURE.md. Status of each task, checked against the code.'
tags: [nooblyjs-ai-desktop, steering]
---

# Implementation Tasks — LLM Project Desktop

**Companion to:** [PRD.md](./PRD.md) · [ARCHITECTURE.md](./ARCHITECTURE.md)
**Status checked:** 2026-12-04 · `npm test`: 89 of 89 pass.

## How to read this list

- **[x]** built, and a test or a direct check of the code confirms it.
- **[~]** built, but differently from the plan. The note says how. The goal of the task still holds.
- **[ ]** not built yet.

The plan of 2026-09-11 named files and vendor SDKs that were later replaced. Where a task was built another way, the
note gives the actual file. Phases are still in the order the work was done, so each one ends at a runnable state.

Ground rules that still hold (from ARCHITECTURE §3): routes do no I/O, services speak no HTTP, adapters touch no disk,
and every error goes through the `AppError` family in `src/lib/errors.js`.

---

## Phase 0 — Foundation

*Exit: the app boots, serves a page on loopback, and `npm test` passes.*

- [~] **T0.1** Dependencies. Built on `nooblyjs-core/ai` over plain HTTP, with no vendor SDKs (see Phase 3). Runtime:
  `bootstrap`, `bootstrap-icons`, `dompurify`, `dotenv`, `ejs`, `express`, `marked`, `nooblyjs-core`. Dev: `playwright`,
  `supertest`.
- [~] **T0.2** Scripts. `start` is `node ./app.js`, `dev` runs nodemon, `test` runs `node --test --test-force-exit test/*.test.js`.
  `test:ui` runs the Playwright layout suite.
- [x] **T0.3** `src/config/index.js`: `.env`, `HOST` (default `127.0.0.1`), `PORT`, `DATA_DIR`, body limit.
- [x] **T0.4** `src/lib/logger.js`: levelled JSON lines, with a redaction helper for key-shaped values.
- [x] **T0.5** `src/lib/errors.js`: `AppError`, `ValidationError`, `NotFoundError`, `ProviderUnavailableError`,
  `StorageError`. Provider failures are not thrown: they become an `error` event on the stream (Phase 3).
- [x] **T0.6** `src/app.js`: `createApp()` returns the Express app. JSON body limit from config, static `public/`, EJS,
  request logging, routes, and the error handler last. The CSP is set per response (Phase 6).
- [~] **T0.7** `app.js` is the entry point, not `server.js`. It warns when `HOST` is not loopback and handles `SIGINT` and
  `SIGTERM`.
- [x] **T0.8** `src/middleware/errorHandler.js`: `AppError` maps to its status and envelope. Anything else is a 500 with
  the stack logged, not returned.
- [x] **T0.9** `.env.example` documents each variable. `.gitignore` covers `.env`, `.env.*` and `data/`.
- [x] **T0.10** Smoke test: `GET /healthz` returns `{ ok: true }` (`test/api.test.js`, added 2026-12-04).

## Phase 1 — Storage layer

*Exit: projects and chats are stored as files, and the storage tests pass.*

- [x] **T1.1** `src/lib/ids.js`: slugged ids with a random suffix, the shape check, and the 64-character cap.
- [x] **T1.2** `src/storage/paths.js`: the only module that builds paths. Every id is validated and contained in `DATA_DIR`.
- [x] **T1.3** Traversal tests in `test/paths.test.js` (7 tests): `..`, absolute paths, and encoded or malformed ids.
- [x] **T1.4** `src/storage/writeQueue.js`: writes to one path run in order, distinct paths run in parallel.
- [x] **T1.5** `src/storage/fsRepository.js`: `readJson`, atomic `writeJson`, listings, `remove`, `ensureDir`.
  A missing file is a `NotFoundError`; other filesystem errors are a `StorageError`.
- [x] **T1.6** Atomic write (`test/storage.test.js`): a failed write leaves the previous version intact, and a successful
  write leaves no temp files.
- [x] **T1.7** Concurrent writes to one file serialise into a valid result (`test/storage.test.js`).
- [x] **T1.8** `src/storage/index.js`: the project index. It is invalidated on writes and by `fs.watch`, and it falls back
  to a 5-second TTL when watching is unavailable.
- [x] **T1.9** `src/storage/bootstrap.js` creates `data/` and the default settings on first run.

## Phase 2 — Project domain

*Exit: the project API works end to end.*

- [x] **T2.1** `src/services/projectService.js`: create, get, list, update, remove. Stamps `createdAt`, `updatedAt` and
  the schema version. The description limit is enforced there.
- [x] **T2.2** Delete is contained in the projects directory (through `paths.js`).
- [x] **T2.3** A malformed project is skipped from listings with a warning instead of failing the list.
- [~] **T2.4** Validation lives in the services, with `ValidationError` and field details, not in a separate
  `middleware/validate.js`.
- [x] **T2.5** `src/routes/projects.api.js`: the project endpoints.
- [x] **T2.6** `test/api.test.js` covers create, read, update, delete, a missing project (404), a missing name, an over-long
  description, duplicate names and traversal ids.

## Phase 3 — Provider layer

*Exit: every configured provider streams through one interface, and no key appears in a response.*

- [x] **T3.1** `src/providers/types.js`: the adapter, request, model and stream-event shapes.
- [x] **T3.2** `src/config/models.js`: the menu of models per provider, with `claude-opus-5`, `claude-sonnet-5`,
  `claude-haiku-4-5-20251001`, `gpt-5`, `gpt-5-mini`, `gpt-4.1`, `gpt-4o`, `gemini-2.5-pro`, `gemini-2.5-flash`,
  `deepseek-chat` and `deepseek-reasoner`. Context windows and quirks come from the shared catalogue in `nooblyjs-core/ai`.
- [~] **T3.3–T3.6** The four vendor adapters (Anthropic, OpenAI, DeepSeek, Gemini) are one factory,
  `src/providers/adapter.js` (`createAdapter`), with four registrations in `src/providers/registry.js`. It uses
  `nooblyjs-core/ai` over plain HTTP, so there are no vendor SDKs. An address can be moved with `<ID>_BASE_URL`.
- [x] **T3.7** Error normalisation in the shared adapter: `explainError` from core, and retries for temporary failures
  before anything streams. A failure becomes an `error` event, never a thrown exception.
- [x] **T3.8** Abort: every adapter ends cleanly when aborted (`test/providerContract.test.js`).
- [x] **T3.9** `src/providers/registry.js`: `listAll`, and `resolve` with the precedence of request, project default,
  then global setting. With no key configured it throws `ProviderUnavailableError` naming the env vars.
- [x] **T3.10** Contract suite (`test/providerContract.test.js`): the shape and order of events, the system prompt,
  failures, and abort, for each adapter, against a local mock (`test/support/mockProvider.js`). No network in CI.
  `test/realAdapters.test.js` runs a whole turn through the real adapters against a local fake of each provider's API (2 tests).
- [x] **T3.11** `src/routes/settings.api.js`: `GET /api/providers` and the settings endpoints. A test checks that no
  response contains a key value.
- [ ] **T3.12** `scripts/smoke-provider.js`: a manual CLI to send one prompt to one provider. Not written.

## Phase 4 — Chat domain and streaming

*Exit: a chat turn streams, persists across a restart, and records errors and aborts.*

- [x] **T4.1** `src/lib/tokens.js`: the token estimate.
- [x] **T4.2** `src/services/contextBuilder.js`: the system block is never trimmed; oldest history goes first; the window
  never opens on an assistant turn; consecutive same-role turns are merged.
- [x] **T4.3** Unit tests (`test/contextBuilder.test.js`, 10 tests): the empty description, history under and over budget,
  the description surviving truncation, and a message larger than the budget failing loudly.
- [x] **T4.4** `src/services/titleService.js`: the title comes from the first user message, and "New chat" is the fallback.
- [x] **T4.5** `src/services/chatService.js`: create, get, list summaries, rename, set model, remove, and append for user
  and assistant messages.
- [x] **T4.6** Chat files are named `<UTC time>-<slug>-<suffix>.json`. The loader finds a chat by its `id` field, so a
  renamed file still loads.
- [x] **T4.7** `src/routes/chats.api.js`: chat endpoints.
- [x] **T4.8** `src/routes/messages.api.js`: the SSE turn. The user message is saved first, then `meta`, then the deltas,
  then the assistant message is saved, then `done`.
- [x] **T4.9** The `: ping` heartbeat every 15 seconds, the `no-cache`, `keep-alive` and `X-Accel-Buffering: no` headers,
  and `setNoDelay`.
- [x] **T4.10** Abort (`test/abort.test.js`): the partial reply is saved with `finishReason: 'aborted'`. A completed turn is
  never marked aborted.
- [x] **T4.11** Provider failure (`test/streaming.test.js`): the user message is kept, and the assistant message records
  `error`.
- [x] **T4.12** The first turn sets the title, unless the chat was renamed.
- [x] **T4.13** Stub-provider tests (`test/streaming.test.js`, 11 tests): event order, persistence on success, failure, and
  a model missing from the catalogue.

## Phase 5 — Server-rendered UI

*Exit: the app works in a browser. Navigation and reading work without JavaScript; JavaScript adds streaming and inline
editing.*

- [~] **T5.1** The shell is `views/partials/head.ejs` and `foot.ejs`, not a `layout.ejs`. The CSP is an HTTP header, not a
  meta tag. There is a skip link.
- [x] **T5.2** `public/css/desktop.css` on top of Bootstrap. The colour tokens follow `prefers-color-scheme`.
- [x] **T5.3** `views/projects.ejs`: the project grid, the empty state, and a real form for new projects.
- [~] **T5.4** `views/project.ejs`: the description edits in place, the defaults, and the chats open inline on the page
  (`test/pages.test.js`). There is no separate project-screen chat list.
- [~] **T5.5** There is no `chat.ejs`. A chat opens on the project page. The old chat URL redirects there with that chat open.
- [~] **T5.6** Partials are `chatItem`, `modelPicker`, `head` and `foot`. Project cards and messages are rendered inline in
  the views, and errors show in the chat panel.
- [x] **T5.7** `src/routes/pages.js` renders the pages. An unknown page is a 404 page (`views/error.ejs`).
- [x] **T5.8** `public/js/lib/markdown.js`: `marked` with `DOMPurify`.
- [~] **T5.9** Browser streaming is `public/js/lib/chatPanel.js` with `public/js/lib/sse.js`, not `chat.js`. It shows
  streaming deltas, the sources, and the truncation notice. Its Stop button is not verified by a test.
- [x] **T5.10** `public/js/projects.js`: create, edit and delete without a reload. Delete asks for confirmation.
- [x] **T5.11** Escaping: a project name with markup renders inert (`test/pages.test.js` and `test/api.test.js`).
  The views contain no inline scripts or inline styles.
- [ ] **T5.12** Accessibility pass: focus order, live region for the stream, modal focus trap and Escape. Not audited.
- [~] **T5.13** `test/ui/layout.test.js` checks layout at phone (375 px), tablet (768 px) and desktop (1280 px) in
  Playwright. The colour schemes are not checked there.

## Phase 6 — Hardening and polish

*Exit: ready for daily use.*

- [x] **T6.1** No inline scripts or handlers. The CSP has no `unsafe-inline` (`test/core.test.js` checks it).
- [x] **T6.2** Token-bucket rate limit on the message endpoint (`src/middleware/rateLimit.js`).
- [x] **T6.3** The truncation notice in the chat panel, from `meta.truncatedHistory`.
- [ ] **T6.4** A per-message footer with provider, model and token counts, which can be toggled. Not built.
- [x] **T6.5** First run: with no key, the projects and project pages say so and link to settings.
- [x] **T6.6** A model that has left the catalogue falls back with no 500 (`test/streaming.test.js`).
- [ ] **T6.7** Performance check at 100 projects × 100 chats against the 200 ms target in PRD §8. No seed script exists.
- [x] **T6.8** `README.md`: setup, configuration, data layout, documents, models, adding a provider, and security.
- [ ] **T6.9** Security review of traversal, XSS, key leakage and the loopback default. The README's Security section
  describes the design, but no review has been recorded.
- [ ] **T6.10** Manual pass over each user story in PRD §6.

## Phase 7 — Documents and retrieval

*Exit: documents can be organised in folders, and chats answer from them by reference and by retrieval.*

- [x] **T7.1** `src/storage/paths.js`: document paths, with safety checks on every operation and portability checks on
  create and rename.
- [x] **T7.2** Tests for traversal, absolute paths, leading dots, control characters, depth limits, reserved names, and
  deleting an awkward existing name (`test/paths.test.js`, `test/documents.test.js`).
- [x] **T7.3** `src/services/documentService.js`: tree, list, read, write, create, folder, remove and move.
- [x] **T7.4** Document writes are atomic, through the same queue as the JSON store.
- [x] **T7.5** Symlinks: a real-path check keeps reads inside the documents tree, and symlinks are left out of listings.
- [x] **T7.6** Move rules: no moving a folder into itself, no overwrite, and documents keep `.md`.
- [x] **T7.7** `src/routes/documents.api.js`: tree, list, read, write, create, move and delete.
- [x] **T7.8** `src/lib/textIndex.js`: tokenising, heading-based chunking, and BM25 search.
- [x] **T7.9** `src/services/retrievalService.js`: an index per project, refreshed when files change; mention parsing; the
  document context block.
- [x] **T7.10** `contextBuilder` gives documents a 40% share of the window, and never displaces the description.
- [x] **T7.11** `messages.api.js` parses mentions, retrieves, and sends `sources` on `meta` and in the saved message.
- [x] **T7.12** Retrieval failures are logged, and the turn continues.
- [x] **T7.13** `views/documents.ejs`: tree, editor and preview.
- [x] **T7.14** `public/js/lib/docTree.js`: tree, collapse state in `localStorage`, drag and drop, and a root drop zone.
- [x] **T7.15** `public/js/documents.js`: open, autosave, Ctrl/Cmd+S, create, rename, delete, move and the unsaved-changes guard.
- [x] **T7.16** `public/js/lib/mentions.js`: `@` autocomplete with keyboard navigation.
- [x] **T7.17** Source chips on assistant messages, live and on reload.
- [x] **T7.18** Tests for documents, chunking, ranking, mention parsing, budget and index refresh (`test/retrieval.test.js`).
- [ ] **T7.19** Browser check of drag and drop, the editor and the `@` menu.

---

## Open work, in order

1. T3.12 smoke script, or delete the task if the contract tests are enough.
2. T6.9 security review, recorded in `.claude/steering/`.
3. T6.7 seed script and the performance check.
4. T6.4 per-message footer, if it is still wanted.
5. T5.12 accessibility audit, and T7.19 and T6.10 manual browser passes.

## Dependency graph

```mermaid
flowchart LR
  P0["Phase 0"] --> P1["Phase 1"] --> P2["Phase 2"] --> P4["Phase 4"]
  P1 --> P3["Phase 3"] --> P4
  P4 --> P5["Phase 5"] --> P6["Phase 6"]
  P1 --> P7["Phase 7"]
```

## Milestones

| Milestone | Phases | Status |
|-----------|--------|--------|
| **M1 — Data works** | 0–2 | Done |
| **M2 — Models answer** | 3 | Done; the smoke script (T3.12) is open |
| **M3 — End to end** | 4 | Done |
| **M4 — Usable product** | 5 | Built; accessibility audit and colour-scheme check open |
| **M5 — Daily driver** | 6 | Open: footer, seed and performance check, security review, manual pass |
| **Documents** | 7 | Built; browser check open |

## Deferred to v2

Attached project files as context · regenerate a turn with a different model · cross-chat search · Markdown export ·
cost tracking · Ollama adapter · per-chat system-prompt overrides.
