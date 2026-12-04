# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Status

NooblyJS CMS is a multi-site CMS on top of NooblyJS Core, in the `nooblyjs-apps` monorepo. It follows the same bootstrap
and factory pattern as the blog and wiki apps, with Bootstrap 5 and plain JavaScript (no build step).

**The MVP is built** to the spec in `docs/mvp-spec.md` (where the spec and the other planning docs disagree, the spec wins):
sign-in through core's auth, sites, a page tree with draft, publish, scheduled publishing and version history, a media
library, site members (owner and editor), public rendering with a sitemap, and page-view counts. `npm test` runs 12 tests
(`tests/cms.test.js`), all passing.

`docs/prd-cms-platform.md`, `docs/implementation-roadmap.md` and `docs/development-todo.md` are the longer plan. They
describe a React and Tailwind front end, which this app does not use, so treat them as ideas, not as the code's spec.
`docs/index.md` explains how the docs are organised. The cross-app status is in `../ROADMAP.md`.

## Commands

```bash
npm install      # nooblyjs-core is a relative dependency: ../../nooblyjs-core (a sibling of the monorepo root)
npm run dev      # node app.js: http://localhost:11011 (PORT overrides)
npm test         # node --test tests/*.test.js
npm run kill     # kill whatever is on port 11011
```

npm copies `nooblyjs-core` into `node_modules/` rather than linking it. After changing `../../nooblyjs-core`, run
`npm install` again.

Environment: `PORT` (default 11011), `CMS_STORAGE_DIR` (default `.noobly-core/`, git-ignored), and
`CMS_BACKGROUND_INTERVAL_MS` (how often scheduled pages publish and view counts flush; the tests shorten it).

## Architecture

- **`app.js`** (entry point): creates the Express app and server, calls `serviceRegistry.initialize(app, eventEmitter,
  options)` with its data and log folders under `CMS_STORAGE_DIR`, serves `public/` at `/`, `docs/` at `/docs` and the
  README at `/readme`, then mounts the CMS with `require('.')(app, server, eventEmitter, serviceRegistry, options)`.
- **`index.js`** (application factory): builds the services (`logger('file')`, `dataService('file')`, `filing('local')`,
  `measuring('memory')`, `authservice('file')`), then calls `src/routes` and `src/views`.
- **`src/routes/`**: `index.js` wires everything and runs the 60-second background timer (scheduled publishing, view-count
  flushes). `sites.js`, `pages.js`, `media.js` and `documentation.js` are the JSON API under `/applications/cms/api`;
  `public.js` serves rendered sites under `/sites/:siteSlug`. `shared/` has the store (`CmsStore` over `dataService`),
  the helpers (`API_BASE_PATH`, `requireUser`) and the error logger.
- **`src/views/`**: the three screens (`dashboard.html`, `site.html`, `editor.html`) at `/applications/cms/...`, each
  behind sign-in, with their scripts in `src/views/js/` and styles in `src/views/css/`.
- **`src/services/`**: `renderer.js` (public HTML for a page and its navigation), `pageViews.js` (view counts through
  `measuring`, flushed on the timer).
- **NooblyJS Core**: a service and provider pair always returns the same singleton. Core's REST and UI routes live under
  `/services/{service}/api/*` and need sign-in. `docs/nooblyjs-core-usage.md` is the reference for service options.

### Auth

Accounts come from core's `authservice('file')`. Self-registration is off: an admin creates users, or invites them, at
`/services/authservice/`. The CMS signs in on core's login page (`/services/authservice/views/login.html`) with
Passport sessions. On first run the auth service writes its admin password to
`.noobly-core/data/INITIAL_ADMIN_PASSWORD.txt`.

### Where data lives

All storage is under `.noobly-core/` (or `CMS_STORAGE_DIR`): sites, pages, versions and view counts in the file
`dataService`, media bytes in the local `filing` store, logs in `.noobly-core/logs/`.

## Tests

`tests/cms.test.js` starts the app on an ephemeral port with `CMS_STORAGE_DIR` pointed at a temporary folder. It covers
sign-in, site creation and duplicate slugs, page sanitising, draft and publish, hierarchy, public rendering and sitemap,
scheduled publishing, media upload checks, site settings, member roles, deletion and the documentation API.
