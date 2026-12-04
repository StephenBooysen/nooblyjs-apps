# Quick Start Guide

The CMS MVP is built: sites, pages (with drafts, scheduled publishing and versions), media, members and public
rendering. The [MVP spec](mvp-spec.md) lists what it does and what is out of scope.

## Prerequisites

- Node.js (the tests pass on Node 22.22; there is no build step)
- A checkout of `nooblyjs-core` next to the `nooblyjs-apps` folder. This app installs it from `../../nooblyjs-core`.

## Install

```bash
npm install
```

npm copies `nooblyjs-core` into `node_modules/` rather than linking it. If you change `nooblyjs-core`, run `npm install` again.

## Run

```bash
npm run dev      # http://localhost:11011
PORT=4000 npm run dev
npm run kill     # stops whatever is listening on port 11011
npm test         # runs the test suite
```

## What's Available

| URL | What it serves | Sign in? |
|-----|----------------|----------|
| `/applications/cms/` | Dashboard: your sites | yes |
| `/applications/cms/sites/:siteId` | A site: its pages, settings and members | yes |
| `/applications/cms/sites/:siteId/pages/:pageId` | The page editor | yes |
| `/sites/:siteSlug` | A published site's home page | no (once the site is online) |
| `/sites/:siteSlug/:pageSlug` | A published page | no |
| `/sites/:siteSlug/sitemap.xml` | The sitemap | no |
| `/applications/cms/api/...` | The JSON API (sites, pages, versions, media, members) | yes |
| `/docs/<file>.md` | Raw files from this `docs/` folder | no |
| `/readme` | The project README | no |
| `/applications/cms/api/documentation/list` | Docs listed in `docs/published.json` | no |
| `/services/` | NooblyJS Core service dashboards | yes |

## Signing In

Self-registration is off. On first run, the NooblyJS auth service creates an admin account and writes its password to
`.noobly-core/data/INITIAL_ADMIN_PASSWORD.txt`. Sign in at `/services/authservice/views/login.html`, then return to
`/applications/cms/`. Create more users or invite them from the auth service. Logs go to `.noobly-core/logs/`. The
`.noobly-core/` folder is git-ignored, and `CMS_STORAGE_DIR` moves it.
