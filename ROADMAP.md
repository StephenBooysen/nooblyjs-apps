# NooblyJS apps: where we are

> Status as of **2026-12-04**. Each app keeps its own roadmap; this page is the overview. Test counts were
> measured on 2026-12-04 by running each app's own test script on Node 22.22. The AI apps declare Node 24 or later,
> so their counts are from a Node 22 run and have not been run on Node 24. Update this page whenever an app's roadmap changes.

## At a glance

| App | What it is | Where its roadmap lives | Built | Tests today | Next up |
| --- | --- | --- | --- | --- | --- |
| [**NooblyJS Cloud** (`nooblyjs-apps-hero-co`)](nooblyjs-apps-hero-co) | PaaS on nooblyjs-core: services, deploys, logs, billing | [`.claude/steering/roadmap.md`](nooblyjs-apps-hero-co/.claude/steering/roadmap.md) | Phases 0–2, 4, 5.1–5.4, 7; most of 3 and 6 on the mock cloud | 189 pass, 1 skipped, 0 fail | Phase 8.7 production readiness (9 of 16 items done) |
| [**NooblyJS AI Factory** (`nooblyjs-apps-ai-factory`)](nooblyjs-apps-ai-factory) | Engineering-lifecycle platform: product, design, the software factory, security, operations | [`.claude/steering/roadmap.md`](nooblyjs-apps-ai-factory/.claude/steering/roadmap.md) | Phases 0–14, 16a–26 | 907 pass, 0 fail, 5 skipped (912 tests) | Phase 27 (no mocks in production, review), then 28 and 34 in progress |
| [**NooblyJS AI Harness** (`nooblyjs-apps-ai-harness`)](nooblyjs-apps-ai-harness) | `noobly`, an AI coding CLI built one concept per phase | [`.claude/specs/Roadmap.md`](nooblyjs-apps-ai-harness/.claude/specs/Roadmap.md) | Phases 00–22 and 24–30 (v1 and v2) | 400 pass, 1 skipped, 0 fail | Not verified with a real model or in Zed; Phase 23 (larger eval suite) skipped |
| [**LLM Project Desktop** (`nooblyjs-apps-ai-desktop`)](nooblyjs-apps-ai-desktop) | Self-hosted Projects workflow for any LLM | [`.claude/steering/TASKS.md`](nooblyjs-apps-ai-desktop/.claude/steering/TASKS.md) (checked 2026-12-04) | Working app: projects, chats, documents, settings, four providers | 89 pass, 0 fail | Security review, seed and performance check, accessibility audit (open items in TASKS.md) |
| [**CMS** (`nooblyjs-apps-cms`)](nooblyjs-apps-cms) | Multi-site CMS on nooblyjs-core | [`docs/mvp-spec.md`](nooblyjs-apps-cms/docs/mvp-spec.md) (MVP) and [`docs/implementation-roadmap.md`](nooblyjs-apps-cms/docs/implementation-roadmap.md) (longer plan) | The MVP: sites, pages, versions, scheduled publishing, media, members, public rendering | 12 pass, 0 fail | Decide what comes after the MVP; the longer plan is still a plan |
| [**Blog** (`nooblyjs-apps-blog`)](nooblyjs-apps-blog) | Medium-style blog with an author dashboard | [`.claude/spec/nooblys-blog-prd.md`](nooblyjs-apps-blog/.claude/spec/nooblys-blog-prd.md) | Working app: posts, comments, claps, tags, search, feeds | 6 smoke tests pass, 0 fail (`npm test`) | Scheduled publishing (nothing publishes a post at its time), rate limits, then the PRD gaps in `nooblyjs-apps-blog/.claude/spec/prd-status.md` |
| [**Wiki** (`nooblyjs-apps-wiki`)](nooblyjs-apps-wiki) | Knowledge wiki, datasource workflows, Teams/Chrome/VS Code/Electron clients | [`.docs/Todo/Requirements-v1.md`](nooblyjs-apps-wiki/.docs/Todo/Requirements-v1.md) and [`.docs/PRD.md`](nooblyjs-apps-wiki/.docs/PRD.md) | Backend and web UI; several clients | Backend: 1,795 pass, 0 fail, in 87 of 87 suites | Check the README's readiness claims against this run; the external workflows repo is no longer needed |

## Per app

### NooblyJS Cloud (hero-co)

- **Phases 0–2:** skeleton, accounts and workspaces, the service catalogue and create flow. Done.
- **Phase 3, real runtime:** the Local network region, public endpoints, auto-deploy webhook, private services and idle
  sleep are done. Still open: deploys from Git, containers on shared hosts, builds, ingress and the Johannesburg cloud
  account (3.2–3.7), which need a cloud account.
- **Phase 4, observability:** done except cloud-provider metrics and logs (4.8).
- **Phase 5, app types:** Static Sites, Cron Jobs and Workflows are done; their create forms and detail pages still need
  designs (5.5).
- **Phase 6, data services:** Postgres and Key Value are done on the Local network; the managed versions (6.2, 6.3) need
  a cloud.
- **Phase 7, billing:** done, on the payments accelerator's Stripe adapter (its sandbox run waits on credentials).
- **Phase 8, hardening:** accessibility and dark mode done; the security review done (8.3); production providers and
  Docker done for one instance (8.1, not yet ticked). Production readiness (8.7) has nine of sixteen items done, and
  8.7.12 (observability) and 8.7.16 (low findings) are partly done. The open items cover operator second factor, build
  egress, indexes, data deletion and image pinning. Other open items: runbooks (8.5), payments hardening (8.6), second to fourth regions (8.2).
- **Phase 9, beyond v1:** not started.
- **Checkboxes:** see the roadmap; tick only when the test passes. The CI workflow (`.github/workflows/hero-co.yml`) has been written but not
  yet run on GitHub.

### NooblyJS AI Factory (ai-factory)

- **Tracker:** Phases 0–14, 16a–16f, 17–25b and 26 are built (26 waits for review). Phase 27 (no mocks in production) is built and
  waiting for review. Phases 28 (hygiene) and 34 (product gaps) are in progress. Phases 29–33 are specified and blocked on
  the decisions D1–D13 in `.claude/specs/fixes-roadmap.md`. Phase 15 is delivered by 27 and 29–32.
- **Test run (2026-12-04):** 912 tests, 907 pass, 0 fail, 5 skipped. Fixed that day: the teammates' schedule check never
  registered (core refuses absolute script paths), a date-dependent drafting budget test, a stale session assumption, and
  the host tests now run one file at a time (`test:host`). The two earlier failures (`kit`, `strategy`) pass.
- **Outside steps still open:** the Phase 12 tenant run (Microsoft 365), the Phase 13 pilot, and the whole-loop pilot.

### NooblyJS AI Harness (ai-harness)

- Phases 00–22 and 24–30 are built and tagged in git (`phase-NN`). Phase 23 (the larger eval suite) was skipped.
- 400 tests pass offline, with 1 skipped.
- Not yet checked: the measured A/B results for Phases 24, 25 and 27 (they need a live model and the eval suite), ACP
  inside Zed, and the seatbelt sandbox on macOS. These are listed in its README.

### LLM Project Desktop (ai-desktop)

- The app runs (port 3000 with `.env.example`, 11201 without `.env`) and its tests cover projects, chats, documents, retrieval, providers, abort, streaming
  and the UI layout. 89 tests pass; the CSP test now matches core's current policy.
- `.claude/steering/TASKS.md` was rewritten on 2026-12-04 from the code: each task is done, built differently (with the
  file that replaced it), or open. Open work is listed at the end of the file.

### CMS (cms)

- The MVP in [`docs/mvp-spec.md`](nooblyjs-apps-cms/docs/mvp-spec.md) is built: sign-in through core's auth, sites, a page
  tree with draft, publish, schedule and versions, a media library with content checks, site members with owner and
  editor roles, public rendering with a sitemap, and page views.
- The planning documents (`prd-cms-platform.md`, `implementation-roadmap.md`, `development-todo.md`) describe a larger
  CMS with a React front end. They are not the plan for the code that exists today.
- Before this pass its README, CLAUDE.md and quickstart said the CMS was "not built". They now describe the MVP.

### Blog (blog)

- Working app: posts (stored as `.post` files), comments, claps, bookmarks, tags, search, feeds and an author dashboard.
- Six smoke tests (`tests/server.test.js`) boot the app on a free port and check its main routes. The `test` script was
  broken (it called `jest`, which is not installed) and is fixed.
- Reviewed against the PRD on 2026-12-04: Milestone 1 is built, Milestones 2 and 3 are partly built, and Milestone 4 is not built.
  The full table is in `nooblyjs-apps-blog/.claude/spec/prd-status.md`. Scheduled posts are saved but never published.

### Wiki (wiki)

- The backend Jest suite (`npm run tests` in the wiki folder) runs 1,795 tests in 87 suites, all passing. The three suites that tested the
  external `nooblyjs-app-wiki-workflows` repository were removed with that dependency (2026-12-04).
- The README's "Production Ready" and "72% complete" claims were removed or replaced with the measured status.

## Known gaps across the workspace

- `nooblyjs-application-blog/` is a leftover folder from before the rename. It holds only a `package-lock.json`, which is
  tracked by git. It can be removed once someone confirms nothing uses it.
- Each app is installed separately; the root `npm install` installs the blog, CMS and wiki only. The root does not run the
  hero-co or AI apps' tests.
- The linked sibling repositories (`nooblyjs-core`, `nooblyjs-accl`, and the accelerators) must sit beside this folder,
  as `../../nooblyjs-core` and so on, for hero-co, the AI apps and the wiki to install.
