# Blog: status against the PRD

Review of 2026-12-04 against [nooblys-blog-prd.md](nooblys-blog-prd.md). The code was read, and each claim below was
checked with a search of the source or a read of the file named. `npm test` (6 smoke tests) passes.

Legend: **Built** = present and used. **Partly** = present with a gap named. **Not built** = no code.

## Milestones (PRD §13)

| Milestone | Status | Notes |
| --- | --- | --- |
| 1. Core registry, auth, API skeleton, public read endpoints, Bootstrap pages | **Built** | Public read endpoints in `src/routes/posts.js`, `tags.js`, `searching.js`; pages in `src/views/`. |
| 2. Redis or PostgreSQL providers | **Not built** | `app.js` uses `'memory'` for cache, data service, queue and search. Posts are files (`filePostStore.js`). |
| 2. Draft editor with autosave, tags, publishing, feed, basic analytics | **Partly** | Draft and publish exist; autosave calls `PATCH /posts/:id`. Tag limit of 5 not enforced. Views are counted (`posts.js`). No review step. |
| 3. Comments, claps, bookmarks, notifications, moderation, admin utilities with API key | **Partly** | Comments, claps and bookmarks exist. No notifications, no moderation or reporting, no API-key gating. |
| 4. Analytics dashboards, digests, offline caching, performance, docs, provider hardening | **Not built** | No digests, no service worker, no read-completion tracking, no dashboards beyond the author's post list. |

## Functional requirements (PRD §6)

| Section | Requirement | Status | Evidence or gap |
| --- | --- | --- | --- |
| 6.1 | Email and password sign-in | **Built** | Core's file `authservice`, through `app.js`. |
| 6.1 | Email verification and password reset | **Not verified here** | The blog contains no verification or reset routes. Core may provide them; check before claiming them. |
| 6.1 | Optional Google sign-in | **Built** | `AUTH_METHOD=google` in `app.js`; the verified-email check is in place. |
| 6.1 | Roles `reader`, `author`, `editor`, `admin` | **Partly** | Only the author check exists (`servicesAuthMiddleware`). No editor or admin roles, and no reader accounts. |
| 6.2 | Draft autosave | **Built** | `PATCH /posts/:id`. |
| 6.2 | Rich text editor | **Partly** | Markdown-style editing; the server stores the body as text. |
| 6.2 | Cover image upload | **Partly** | `coverImage` is a field. No upload route. |
| 6.2 | Inline image upload, YouTube and Vimeo embeds | **Not built** | No code. |
| 6.2 | Tags, at most 5 per post, with autocomplete | **Partly** | Tags exist. No cap is enforced in code; the PRD says 5 and CLAUDE.md's data model says 10. Decide one and enforce it. Autocomplete not checked. |
| 6.2 | SEO fields (title, description, canonical) | **Built** | `seo` on posts; canonical in the sitemap and pages. |
| 6.2 | Review step, then publish | **Not built** | Draft and published only. |
| 6.2 | Scheduled publishing | **Not built** | `scheduledFor` is saved on the post (`filePostStore.js`), but nothing publishes a post when its time comes. A post scheduled for later stays a draft. |
| 6.2 | Version history | **Not built** | No history is kept. |
| 6.3 | Home feed: featured, latest, trending tags | **Built** | `src/views/js/app.js`, `GET /feed/home`. |
| 6.3 | Reading time and share | **Built** | Reading time in `app.js`; share buttons present. |
| 6.3 | Related articles | **Not built** | No code. |
| 6.3 | Dark mode and typography toggle | **Not built** | No toggle found in the reader. |
| 6.3 | Service worker, last 10 articles | **Not built** | No service worker. |
| 6.4 | Search | **Built** | `searching.js`, backed by core's `searching('memory')`. |
| 6.4 | Tag landing pages | **Not built** | Tags are listed, with no landing page per tag. |
| 6.4 | Bookmarks | **Built** | `POST /posts/:id/bookmark`. |
| 6.4 | Threaded comments, Markdown subset | **Partly** | Flat comments only. Escaped as text, not rendered as Markdown. |
| 6.4 | Moderation queue and abuse reporting | **Not built** | No code. |
| 6.4 | Clap limit per user per post | **Not built** | `claps.js` caps each request at 50 but does not track users, so anyone can clap without limit. |
| 6.5 | In-app notifications, digests, webhooks | **Not built** | `notifying` is created in `app.js` and never used. |
| 6.6 | Moderation dashboard, takedown, suspension, audit log | **Not built** | No code. |
| 6.6 | Rate limits per endpoint group | **Not built** | `app.js` mentions limiters in a comment only. No rate limiting is applied to comments, claps or sign-in. |
| 6.7 | Page views and reads | **Partly** | Views are counted. No read-completion (50% scroll) tracking. |
| 6.7 | Analytics API | **Not built** | No analytics endpoints. |

## Security review (notes, not a full audit)

- **Escaping:** the article body and comments are escaped before display (`src/views/js/app.js`, `markdownToHtml`).
  The author screens escape their values. No injection was found in the reviewed paths.
- **Writes are guarded:** post create, update, delete and publish, settings, and comment moderation require an author.
  Comment creation and clapping are open to anyone, by design, and have no limit.
- **Session secret:** outside production the session secret falls back to `dev-only-insecure-secret`. Production exits
  without `SESSION_SECRET`.
- **No Content-Security-Policy** is set by the blog. The Bootstrap pages load their scripts from the same origin.
- **Public status endpoint:** `GET .../status` returns post and comment counts. Harmless, but it is public.
- **`/docs` mount:** `app.js` serves `docs/` at `/docs`, but no `docs/` folder exists.
- **`.app-blog/`** holds the local users, roles and the initial admin password. It is git-ignored and not tracked.

## Housekeeping found in the review

- `package.json` is named `nooblyjs-application-blog`, and its `homepage`, `bugs` and `repository` URLs point at a
  repository named `nooblyjs-applicationsg` (a typo in the URL). Confirm the real repository before changing them.
- `app.js` registers services that nothing uses: `scheduling`, `queue`, `notifying`, `workflow` and `worker`, and
  `measuring` is passed on but not used. Removing them, or using them for scheduled publishing and notifications, is a
  decision for the owner.
- `package.json` `directories.doc` names a `docs/` folder that does not exist.

## Suggested next steps, in order

1. Publish scheduled posts: a timer that moves a post to published when `scheduledFor` has passed (core's `scheduling`
   is already registered).
2. Rate limits on comments, claps and sign-in, and a per-user clap limit.
3. Decide the roles: whether `editor` and `admin` are needed for the next release.
4. Move the stores from `memory` to a persistent provider (Milestone 2).
5. Moderation: reporting, a queue, and takedown.
