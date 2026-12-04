---
inclusion: always
type: Roadmap
title: NooblyJS Cloud — Roadmap
description: The build order for NooblyJS Cloud, phase by phase, with exit checks and the work it needs from nooblyjs-core and the three accelerators.
tags: [hero-co, nooblyjs-cloud, steering, roadmap]
---

# NooblyJS Cloud — Roadmap

> **Status (2026-12-04):** Phases 0–2, 4, 5.1–5.4 and 7 are done; most of 3 and 6 are done on the mock cloud and the
> Local network, with the cloud-account items open (3.2–3.7, 6.2, 6.3). Phase 8: accessibility, dark mode and the security
> review are done, production providers are done for one instance (8.1, not yet ticked), and production readiness (8.7)
> has nine of sixteen items done. Phase 9 is not started. `npm test` passes 189 of 190 (1 skipped) on 2026-12-04. The
> CI workflow is written but not yet run on GitHub. Overview across the apps: `../../ROADMAP.md`.
> Draft v1 · 2026-11-19, revised the same day: theme at `nooblyjs/styling`, `mount()` for every
> accelerator, platform hosting moved into the infrastructure accelerator's phase 8, billing on the new payments
> accelerator. What and why: `product.md`. With what: `stack.md` (§ numbers below point there).
> **Tick a box in the same change as the work.** A phase is done when its **exit check** passes.

Ground rules for every phase:

- **Mock first.** Everything works offline on the infrastructure accelerator's mock cloud and the payments
  accelerator's mock provider (seed story, tests, screens) before any real cloud or provider is involved.
- A screen is done when it matches its mock-up in `.claude/steering/ui/` at desktop and phone width, uses the theme's
  tokens and the style guide's **Never** list, is keyboard and screen-reader usable, and every number comes from records.
- `npm test` stays green and offline. Every new API route gets a permission test and a cross-workspace isolation test.
- Work that belongs in **nooblyjs-core** or an **accelerator** is done there, on that repo's own roadmap, and only
  ticked here when it lands. Those items are marked **[core]**, **[infra n.n]** (`nooblyjs-accl/.claude/steering/
  infrastructure-roadmap.md`, specs in `nooblyjs-accl-infrastructure/.claude/specs/`), **[pay n.n]**
  (`nooblyjs-accel-payments/.claude/steering/payments-roadmap.md`) or **[cx]**.

## Where we start (2026-11-19)

- This repo has a blank `package.json` (CommonJS, no scripts) and the UI steering in `.claude/steering/ui/`.
- **Theme:** `nooblyjs/styling/styles.css`, already copied verbatim by core and the customers accelerator.
- **nooblyjs-core 2.0.0** is ready: every service we need, CSP helpers that allow jsDelivr and Google Fonts. No GitHub
  sign-in provider (use `passport`).
- **Infrastructure accelerator 0.2.0**: phase 2 on the mock cloud; entry point is now `mount()` (its 0.6a, done
  2026-11-19, 122 tests green on Express 4 and 5). Endpoints (3), buckets (4), databases (5), deploy from Git (6) and
  **platform hosting (8.1–8.8)** are specified, not built.
- **Customers accelerator 0.3.0**: customer and marketing modules complete; support is a placeholder.
- **Payments accelerator**: steering, spec and roadmap written 2026-11-19; no code.

### Dependency map

| NooblyJS Cloud phase | Needs first |
| --- | --- |
| 0 Skeleton | — |
| 1 Accounts | [cx] (done) · [pay 0–1] for the billing account on sign-up (can follow in Phase 7) |
| 2 Create flow (simulated) | [infra 8.1] mock platform API |
| 3 Real runtime | [infra 3, 6, 8.2, 8.3, 8.4] and one real region ([infra 2.8–2.10]) |
| 4 Watch screens | [infra 8.5] |
| 5 Static, Cron, Workflow | [infra 4, 8.8] · core scheduling and workflow |
| 6 Postgres, Key Value | [infra 5, 8.6, 8.7] |
| 7 Billing | [pay 0–3] · [infra 8.5] usage |
| 8 Launch | [pay 5] · [infra 8 exit check] |

---

## Phase 0 — Skeleton and foundations

Goal: the app boots with core and the three accelerators mounted, the theme, the shell and empty pages for every route.

- [x] 0.1 `package.json`: ESM, `engines >= 22.12`, `file:` links to core and the three accelerators, scripts (`start`, `dev`, `seed`, `test`, `test:ui`); `CLAUDE.md` pointing at these three files.
- [x] 0.2 `app.js`: Express 5, one shared `EventEmitter`, `serviceRegistry.initialize(app, eventEmitter, …)`, providers per stack §3.1 (dev), core's CSP helper, `/health/live`.
- [x] 0.3 `src/platform/accelerators.js`: `mount()` customers (`customer`, `marketing`) → payments (`payments`, `billing`, mock provider; stub until [pay 0] lands) → infrastructure (`/infrastructure`, `platform: { enabled: true }`, with the `host` object: auth, `requireRole`, audit, events, store, people, frame); reverse `shutdown()`. Test: all mount on Express 5; a missing capability mounts nothing.
- [x] 0.4 Theme: copy `nooblyjs/styling/styles.css` verbatim to `public/css/styles.css`; load Bootstrap 5.3.3 and Bootstrap Icons 1.11.3 from jsDelivr before it; `public/css/hero-co.css` with JetBrains Mono and the token map of stack §5.
- [x] 0.5 `.nj-` components in `hero-co.css`: status pill, stat tile, meter, option card, stepper, sticky summary, repo row, instance tile, log viewer shell, empty state.
- [x] 0.6 Client: `router.js` (real URLs, deep links), `api.js`, `sse.js`, `charts.js` (area, stacked bar); the app shell (top bar, workspace switcher, sidebar from product §5) with an empty page per route.
- [x] 0.7 Test harness: `node:test` on the mock cloud; Playwright smoke at desktop and phone width with a CSP-violation check.

**Exit check:** `npm start` serves the shell; every route in product §5 renders (deep link + refresh); the operator
can open `/infrastructure` and `/admin/customer/`; `npm test` and `npm run test:ui` green offline. *Done 2026-11-19: payments reported pending until [pay 0] lands.*

## Phase 1 — Accounts, workspaces and the sign-up screen

Goal: a person can sign up and land in their own empty workspace.

- [x] 1.1 Sign-up screen (*Sign up* mock-up): hero, service chips, feature rows, the account card with validation (password ≥ 12 chars with a number).
- [x] 1.2 Email + password sign-up and sign-in on core `authservice`; sessions; verify-email and reset-password flows.
- [x] 1.3 **Continue with GitHub** through `passport-github2` (core's `passport` provider is local-strategy only, so the strategy lives in `src/platform/auth.js`; a mock GitHub at `/dev/github` serves the OAuth flow offline). **[core]** if a reusable GitHub strategy belongs in core.
- [x] 1.4 Domain records on dataService: workspace, membership (Owner/Member), project, environment; created on sign-up.
- [x] 1.5 Customers accelerator link: `customers:upsert` by identity `nooblyjs-cloud:<personId>`, organisation per workspace, consent from the form; welcome and verify-email via `sendTransactional`.
- [x] 1.6 Workspace isolation middleware; isolation test suite started here and extended every phase.
- [x] 1.7 Settings → Members: invite by email, remove, one role.

**Exit check:** sign up with email and with GitHub; each lands in its own workspace with *Production*; the operator
sees the new customer, organisation and consent in the customer 360; a second person cannot reach the first's workspace
by any URL or API call. *Done 2026-11-19 (`test/accounts.test.js`, `members.test.js`, `isolation.test.js`, Playwright).*

Follow-ups found in Phase 1:
- **[core]** a password-policy option on authservice: core's rule (10+ characters with upper, lower, digit and symbol)
  differs from product §3.1, so `createCoreAuth()` replaces the instance's `validatePasswordStrength`.
- **[cx]** a way to send a transactional template without click tracking: verify, reset and invitation links are
  rewritten through the customers accelerator's click tracker, so their one-time tokens are stored in its tracking
  links. The tokens are single-use and short-lived; the store is operator-only.
- Production email: the customers accelerator's SMTP adapter (needs a nodemailer transport) is not wired yet, so
  account emails stay in its console outbox. Needed before a production launch.
- The customers accelerator runs on the memory data provider here, so customer records are lost on restart in
  development; production needs its MongoDB provider (stack §3.1).

## Phase 2 — Service catalogue and the create flow (mock platform)

Goal: the create screens work end to end against the infrastructure accelerator's mock platform API.

- [x] 2.1 **[infra 8.1]** Platform API and workloads on the mock cloud (`services.platform`, tenant labels, deploy events).
- [x] 2.2 Service model and `src/platform/workloads.js` (service → workload spec; plan name → `{ cpu, memoryMb }`). Plan names and prices come from the payments catalogue once [pay 1.2] lands; a local table until then.
- [x] 2.3 **Create a new service** screen: the nine option cards in two groups, copy verbatim, Beta badge, stepper.
- [x] 2.4 **GitHub connection**: install/OAuth, organisations, repo search and list (cached), branches. GitHub page.
- [x] 2.5 **New web service** screen: four fieldsets, live Summary with estimate, Auto-deploy switch, *Deploy web service*; 422 field errors inline.
- [x] 2.6 Env vars and **environment groups**: encrypted at rest, *Add from .env*, link group; Environment groups page.
- [x] 2.7 Deploy records from `infrastructure.deploy.*` events; service page shows build progress.
- [x] 2.8 Seed story (product §9) on top of the accelerator's [infra 8.1.7] tenant seed: `npm run seed [-- --reset]`.

**Exit check:** after `npm run seed`, creating a web service from a seeded repo shows mock build progress and lands on
its service page as *Live*; secrets never appear in API responses; another workspace cannot see the workload.

## Phase 3 — Real runtime (one real region)

Goal: Web, Private and Worker services build from GitHub and run on shared hosts behind `*.nooblyjs.app`.

**First, on local servers (decided 2026-11-20).** Before any cloud, services run on your own Ubuntu servers on the
local network, through the infrastructure accelerator's spec **8.9 Local servers** (an outbound Node 22 agent driving
Docker; LAN addresses, no TLS; live logs like Render's). The first server is this Codespace. hero-co's part:

- [x] 3.0a **[infra 8.9]** Local servers in the accelerator (sites, enrolment, agent, `runtime-local`, telemetry).
- [x] 3.0b Local sites in the region list ("Local network · lan-dev"); `resolveSecrets` hook opening sealed variables at deploy.
- [x] 3.0c Service page: its URL `<base URL>/<workspace>/<service>/` (decided 2026-11-20: path routing on this app's URL, like Render; `src/routes/proxy.js`); live build log and a Logs terminal (search, errors only, pause). Public Git URLs as a source.
- [x] 3.0d Exit check: this Codespace enrolled; a web service created in hero-co builds from a repo, runs as two instances
  and answers on its LAN address; its logs stream live on the service page.
  (Run 2026-11-20 on this Codespace: `twin` from render-examples/express-hello-world, two instances at 1 vCPU / 2 GB,
  read-only, all capabilities dropped; a changed variable rolled both over with 171 of 171 requests answered; the
  agent stopped and started again delivered the lines written meanwhile once each; live stats on the server row.)

The items below then bring the same services to a cloud region behind `*.nooblyjs.app`.

- [x] 3.1 **[infra 3]** Public endpoints (Caddy, Let's Encrypt). (Infra phase 3 is built and tested on the mock cloud; its exit check needs a cloud account, 3.6.)
- [ ] 3.2 **[infra 6]** Deploy from Git (clone with a token, health-check gate).
- [ ] 3.3 **[infra 8.2]** Containers on shared hosts: pools, placement, limits, tenant networks, jobs. (All but one: a tenant's private names across hosts, infra 8.2.8.)
- [ ] 3.4 **[infra 8.3]** Builds (Node 22, Python 3.12, Go 1.23, Dockerfile) and the registry. (Built and tested on the mock registry; Artifact Registry and ECR come with the adapters, 3.6.)
- [ ] 3.5 **[infra 8.4]** Ingress, wildcard `*.nooblyjs.app`, custom domains, rolling deploys across hosts. (All but the wildcard certificate, infra 8.4.2: it needs a cloud account, a Caddy with the DNS module, and shared certificate storage.)
- [ ] 3.6 **[infra 2.8–2.10]** One cloud adapter and account connection for Johannesburg.
- [ ] 3.7 Operator setup: host pool, builder pool and ingress pool for Johannesburg (through the accelerator's screens); `INFRA_PLATFORM_DOMAIN=nooblyjs.app`.
- [x] 3.8 Auto-deploy webhook (`/hooks/github/<workspace>`, HMAC with the workspace's own secret, branch filter, redeliveries deploy once) → `workloads.deploy()`; *Manual deploy*, *Restart*, *Suspend* (and *Resume*) buttons. `test/deploys.test.js`.
- [x] 3.9 Private Services: internal host name shown on the service page (`<name>.<workspace>.internal:10000`, the platform's); Worker: no URL, no port fields.
- [x] 3.10 "Region is full" message from `quota` errors on the create flow (under Region on the form; and on a deploy that finds no room, with the region's name).
- [x] 3.11 **Idle sleep [infra 8.4.8]**: Web services with no requests for 15 minutes scale to zero; the
  ingress holds the next request, wakes the service and forwards it. The service page shows *Sleeping*. Workers, cron
  jobs and static sites never sleep. Plans are a flat price per service for 1 to 10 instances (product.md §11).
  Changed 2026-11-21: Private Services and Local network services do not sleep either: nothing sits in front of them
  to hold the request while they wake.

**Exit check:** in one real region, deploy a private Node repo as a 2-instance Web Service; reach it on
`https://<name>.nooblyjs.app`; push a commit and watch it roll out with zero failed requests; push a failing health
check and confirm the old version keeps serving; a Worker runs with no URL; a Private Service is reachable from the
workspace's web service and from nowhere else.

## Phase 4 — Dashboard, service detail, metrics and logs

Goal: the two "watch it" screens, with real numbers.

Done 2026-11-22 for the **Local network** region (the user asked for it first), on the mock agent in tests and on this
machine's Docker by hand. Cloud regions draw the same screens and say their charts *arrive with cloud monitoring*:
**4.8** below carries that.

- [x] 4.1 **[infra 8.5]** Workload telemetry: per-instance metrics and log streaming to the launcher. Infra
  `test/local-telemetry.test.js`, `test/agent-docker.test.js` (real Docker: crash → restart → follow again, real exit
  code); `services.platform.workloads.instances()` for the tiles.
- [x] 4.2 Metric history: `telemetry.subscribe({ onMetrics })` → `src/telemetry/metrics.js` (raw 10 s for 1 h, minute
  for 24 h, hour for 30 days, saved through `filing`); requests and bytes counted by the proxy; payloads carry their
  limits. `test/telemetry.test.js`, `test/watch.test.js`.
- [x] 4.3 Log storage (stack §4.3): live tail over SSE, minute chunks of NDJSON in `filing`, retention sweep by plan,
  search by scanning the window (no index: see D9). Build lines join as level `build`; download as text.
  `test/telemetry.test.js`, `test/watch.test.js`.
- [x] 4.4 **Environment dashboard** (*Production dashboard* mock-up): four stat tiles, CPU allocated by service, services
  list with type-specific meters, recent deploys. `GET …/dashboard`; `test/watch.test.js`, `test/ui/watch.spec.js`.
- [x] 4.5 **Service detail** (*api service* mock-up): header and actions, tabs (`?tab=`, arrow keys), Resources charts
  with range, instance tiles, dark log viewer (live/paused, level filter, search, empty state, retention footer).
  `test/ui/watch.spec.js`.
- [x] 4.6 Deploys tab and workspace **Deploys** page; workspace **Metrics** and **Logs** pages. `test/watch.test.js`,
  `test/ui/watch.spec.js`.
- [x] 4.7 Scaling tab: change instance type (no rebuild) and count → `workloads.scale()`, audited `service.scaled`.
  `test/watch.test.js`. Since 2026-11-22 a count alone adds or removes instances and leaves the others running (a new
  type still replaces them all); a scale that cannot finish (a full site) keeps what ran, puts the record back and
  says why on the Scaling tab (`infrastructure.workload.scale_failed`).
- [ ] 4.8 Cloud regions: metrics and logs from the cloud providers' monitoring (infra 8.5 for `aws`/`gcp`/`azure`), then
  the same stores and screens.

**Exit check:** the seeded dashboard and service page match their mock-ups with computed numbers; a `console.log`
in a deployed service appears in the live tail in under 3 seconds; CPU on the chart moves when load is applied.
Met on the Local network 2026-11-22 (real Docker, `render-examples/express-hello-world`, 2 × Starter): lines in the
live tail within a second; under load CPU rose to 0.41 of the 0.5 vCPU cap per instance and fell back; requests and
bytes matched the load generator's counts; a redeploy under load answered every request.

## Phase 5 — Remaining app types: Static Site, Cron Job, Workflow

- [x] 5.1 **[infra 4, 8.8]** Buckets, static sites and the CDN. Where the platform serves sites itself (infra 8.8.1,
  8.8.2, 8.8.5; stack D12): the build runs once, the publish directory is copied out of the image and stored by
  content hash, and the site switches to a deploy in one write; the last 6 deploys' files are kept for rollback. A
  Local network site answers at `<base URL>/<workspace>/<site>/` through our proxy (sandboxed, cookies kept out) with
  the platform's cache headers, ETags, `_redirects`, `_headers`, single-page-app fallback and `404.html`; its build gets
  that path as `BASE_PATH`. The cloud CDN adapters (infra 8.8.3) and custom domains (8.8.4) are not built.
  `test/static.test.js`.
- [x] 5.2 Static Site form and page: build command, publish directory, bandwidth and cache-hit meters.
  `test/static.test.js`, `test/ui/static.spec.js`. Create form with the publish directory, single-page app, no start
  command or instances, free; service page with what it serves (deploy, files, size, since when), Bandwidth this month
  (of the workspace's 100 GB) and Cache hit rate meters, the deploys kept with Roll back (at once, no build), the publish
  directory (a new one builds again) and single-page app (at once), and how redirects, headers and caching work;
  requests and bandwidth on Metrics; the same meters on the dashboard and Metrics cards. Run for real 2026-11-22 on the
  Local network with `render-examples/create-react-app` (`PUBLIC_URL=$BASE_PATH npm run build`, publish directory
  `build`): built in 4 min 19 s, 10 files (506 KB) uploaded; HTML `no-cache`, hashed JS a year, a 304 for a known ETag,
  single-page routes 200, `missing.png` 404; a second deploy served 200 on every check while it built and switched;
  rollback to the first deploy took 153 ms; no container was left running.
- [x] 5.3 Cron Job: a UTC schedule firing `workloads.runJob()` (our own minute scheduler, stack D10); last run, peak
  memory, next run. `test/cron.test.js`, `test/jobs.test.js`, `test/ui/cron.spec.js`. Create form with the schedule
  previewed in words; service page with Run now, the schedule (changed from the next run, no rebuild), the runs with
  their logs, a Logs tab and Scaling by type only; dashboard and Metrics cards. One run at a time: a fire while one is
  going is skipped and the service's logs say so. Run for real 2026-11-22 on the Local network (every minute: two
  runs succeeded with 162 MB and 143 MB peaks of 512 MB; a 71 s run exited 3, the fire in its minute was skipped, Run
  now was refused while it ran).
- [x] 5.4 Workflow: tasks (name, command, retries) and how many run at once; each task run a one-off container through
  `workloads.runJob()` from our own queue (stack D11; infra spec 8.2 R6: job runs side by side up to the job's
  concurrency, with per-run env). `test/tasks.test.js`, `test/ui/workflow.spec.js`. Create form with task rows; service
  page with Run (JSON input as `TASK_INPUT`), the task runs with each attempt's log and Cancel while waiting, tasks and
  concurrency changed from the next run (no rebuild), Trigger from code (`/api/v1/tasks/...` with a per-Workflow bearer
  key, shown once), a Logs tab and Scaling by type only; Tasks running and Queue meters on the dashboard and Metrics.
  Failed runs retry after 10 s, doubling to 5 min; past the concurrency, runs wait (up to 1,000). Run for real
  2026-11-22 on the Local network (concurrency 2: two 9 s runs side by side, the third started when one ended; a task
  exiting 3 failed, was tried again 10 s later and failed for good after 2 attempts; a run triggered with the key
  succeeded, a wrong key got a 401; every run's container was removed).
- [ ] 5.5 Create forms and detail pages for each (designs needed).

**Exit check:** the seeded `storefront`, `etl` and `orders` services run for real and show the meters from the
dashboard mock-up.

## Phase 6 — Data services: Postgres and Key Value

Decided 2026-11-19: built in the infrastructure accelerator (specs 8.6 and 8.7), not as containers here.

- [x] 6.1 **[infra 5]** Databases foundation: data stores are service records of type `postgres` / `keyvalue` naming the
  platform's database or store (stack.md D13; `test/datastores.test.js`).
- [ ] 6.2 **[infra 8.6]** Managed Postgres (PITR, replica, HA, per-tenant access). *Local network done (2026-11-22):
  a database and its own role per Postgres service on the operator's server, reached only through the agent's relay
  on the workspace's network, daily and on-demand backups (7 kept) and restore into a new database. PITR, replicas and
  HA wait for the cloud adapters (infra 8.6.2, 8.6.3).*
- [ ] 6.3 **[infra 8.7]** Managed Key Value (Memorystore / ElastiCache for Valkey). *Local network done (2026-11-22):
  a Valkey container per store on the workspace's network (password, memory limit, eviction, no persistence).
  Memorystore and ElastiCache wait for infra 8.7.2, 8.7.3.*
- [x] 6.4 Create forms, detail pages (storage/memory, connections, backups), *Link to service* → `DATABASE_URL` / `REDIS_URL` as secrets
  (`test/datastores.test.js`, `test/ui/datastores.spec.js`; the connection string is put in the variable by the
  platform when the container starts, never stored with the service).

**Exit check:** create Postgres and Key Value, link them to the seeded `api`, connect from it, and confirm no other
workspace can reach them.
*Run on the Local network on 2026-11-22 with real Docker and Postgres 18: the seeded `api` (Johannesburg, mock cloud)
links the seeded `database` and `cache`. A Local network workflow linked to `notes-db` and `notes-cache` connected for
real (inserted rows as its own role; INCR on Valkey). A container in another workspace, given the full connection
strings, was dropped by the relay, refused at every other gateway, could not resolve the store's name, and timed out
on its address.*

## Phase 7 — Billing

Built on `nooblyjs-accel-payments`.

- [x] 7.1 **[pay 0–1]** Payments skeleton, accounts, catalogue, payment methods, `CardForm`.
- [x] 7.2 **[pay 2]** Subscriptions, usage, rating, invoices, tax.
- [x] 7.3 **[pay 3]** Collection, dunning, refunds, webhooks, Stripe adapter (Stripe first, decided 2026-11-22; payments O2). *The Stripe adapter is checked against a stand-in Stripe API; its sandbox run waits for test keys (payments 3.5).* The operator UI (*NooblyJS Pay* at `/admin/payments/`) and the hosted checkout follow the payments mock-ups.
- [x] 7.4 Billing account per workspace on sign-up (`ensureAccount`); plan table and meters seeded in the payments catalogue; the Summary's *Estimated / mo* reads its prices.
- [x] 7.5 Hourly usage hand-off: `services.platform.usage()` **[infra 8.5.5]** → `pay.billing.recordUsage()`. *Decided 2026-11-23 (stack D14): one service-hour per paid service per hour, from our own service records, so a month is the flat monthly price.*
- [x] 7.6 Free tier enforcement with the *Add a card* prompt (`CardForm`); `pay.account.delinquent` → suspend after the final dunning attempt, with warnings first.
- [x] 7.7 **Billing** page: plan, usage this period, next invoice estimate (`BillingSummary`), cards, invoices (PDF).

**Exit check:** a month of seeded usage produces an invoice within 5% of the sum of the Summary estimates shown at
creation; a declined card is retried and the owner is emailed each time; a paid invoice shows on the Billing page.
*Passed 2026-11-23 on the mock provider (`test/billing.test.js`, `test/ui/billing.spec.js`).*

## Phase 8 — Hardening and launch

- [ ] 8.1 Production providers: MongoDB dataService, Redis queue/cache/sessions; `TRUST_PROXY`; Dockerfile and CI (Node 22 + 24, tests, Playwright, audit).
  *Done for one instance (2026-11-23, `.claude/steering/production.md`): records in MongoDB with `MONGODB_URL` (core's MongoDB
  provider fixed to replace on update, as its contract says), sessions in Redis with `REDIS_URL`, start-up warnings
  for what production lacks, `/health/ready`; the whole suite passes on MongoDB and Redis, and a sign-in survives a
  restart (`test/production.test.js`); the Docker image ran in production against both. CI in
  `nooblyjs-apps/.github/workflows/hero-co.yml` (not yet run on GitHub). hero-co uses no core queue or cache, so
  Redis is sessions only. Open: several instances need core's sign-in records, the infrastructure FsStore and
  telemetry off `DATA_DIR`.*
- [ ] 8.2 Second, third and fourth regions (Frankfurt, Virginia, Singapore): pools and ingress per region.
- [ ] 8.3 Security review: tenant isolation, container hardening, webhook verification, secret handling, rate limits, payments SAQ A scope.
  *Reviewed 2026-11-23 (`.claude/steering/security-review.md`); six findings fixed, each with a test in `test/security.test.js`
  that fails without its fix: a team named like one of our paths could put its Local network service in front of our
  scripts (critical: every path segment is now reserved, checked against the live routers); an open redirect after
  sign-in; live event streams outliving access; origin-wide headers from proxied apps; the webhook parsing before
  checking; an unbounded rate limiter. Egress rules for builds and containers followed the same day (infra spec
  8.9 R14). Open before customers: a separate origin for Local network apps, userns-remap on hosts, rate limits in Redis for several instances.*
- [x] 8.4 Dark mode in `hero-co.css` (`data-bs-theme="dark"`); accessibility audit (axe) on every screen.
  *Done 2026-11-23 (`.claude/steering/accessibility.md`, `test/ui/a11y.spec.js`): axe's WCAG 2.2 AA rules pass on every screen,
  desktop and phone, in light and dark mode, and on the operator screens; fixed links told apart by colour only, the log
  header's contrast, scrolling tables and logs unreachable by keyboard, and touch targets under 44 px. Dark mode follows
  the device, with Settings → Appearance (System / Light / Dark) to override it; the log viewer stays dark.*
- [ ] 8.5 Operator runbooks: host drain, region full, failed builds across tenants, failed payments.
- [ ] 8.6 **[pay 5]** Payments v1.0 hardening.
- [ ] 8.7 **Production readiness** (the audit of 2026-11-23: `.claude/audits/2026-11-23-production-readiness-security-audit.md`;
  S = security finding, P = production readiness finding). In priority order; each box is ticked with the test that
  proves it.

  *Before any real customer*
  - [x] 8.7.1 **Email is delivered in production** (P1). `SMTP_URL` and `EMAIL_FROM` give the customers accelerator an
    SMTP channel; production refuses to start without one (`EMAIL=off` says so on purpose); a reset email reaches the
    transport in a test.
    *`src/platform/mail.js` (nodemailer; `smtp://` must offer STARTTLS); `test/production-readiness.test.js`.*
  - [x] 8.7.2 **No sample data outside development** (P2). The infrastructure seed story, the demo customers and
    `npm run seed` only with `NODE_ENV=development` or `test`; a production start writes no sample data (test).
    *`config.sampleData`; the infrastructure folder is marked `content: false`, so nothing seeds it later.*
  - [x] 8.7.3 **Development sign-in fails closed** (S1). `/dev/login`, `X-Dev-Person`, the mock GitHub and Google and
    the development people only with `NODE_ENV=development` or `test`; an unknown `NODE_ENV` (`prod`) refuses to
    start, and so does an unset one with an `https://` `PUBLIC_URL` (tests).
    *`configProblem()`; `npm start`, `npm run dev` and `npm run seed` pass `--development`, which stands for an unset
    `NODE_ENV`; `node app.js` (the image) does not.*
  - [x] 8.7.4 **Every secret has its own key, and the mock cloud stays out of production** (S6, P7). Production
    refuses to start without `INFRA_SECRET_KEY` and `SETTINGS_SECRET` (no fallback to `SESSION_SECRET`), or with the
    `mock` provider unless `INFRA_ALLOW_MOCK=1`; `production.md` lists every variable.
    *`productionProblem()`: the four keys present and all different; CI's image run sets them.*
  - [x] 8.7.5 **core's settings live under `DATA_DIR`** (P4), not `./.application/settings` beside the code (test:
    nothing is written outside `DATA_DIR`).
    *`DATA_DIR/settings/settings.enc.json`, through core's `setDefaultProvider('settings', …)`.*

  *Before taking payments*
  - [x] 8.7.6 **A CSP without public CDNs, and vendored assets** (S2). Bootstrap and Bootstrap Icons served from
    `public/vendor/`; `script-src` without jsDelivr, unpkg or Google Tag Manager; `integrity` on anything third-party
    that stays; a script inventory for the Billing page.
    *`src/platform/csp.js`: hero-co's pages (Billing included) and the hosted checkout `script-src 'self'` (+ Stripe);
    core's `/services` pages and the customers accelerator's screens also get the exact files they load (no whole
    host, no Tag Manager). Inventory in `security-review.md`; `test/csp.test.js` fetches each page and checks every
    third-party file it loads against its policy.*
    - [ ] **[core] [accl]** Vendor Bootstrap, Chart.js and Swagger UI in core's and the accelerators' own views (core's
      sign-in page loads Bootstrap's JS from jsDelivr), then empty `THIRD_PARTY` of scripts.
  - [x] 8.7.7 **One instance per `DATA_DIR`, enforced** (P3). An exclusive lock at start-up; a second process refuses
    to start; `production.md` says to deploy by stop-then-start.
    *`src/platform/lock.js`: `DATA_DIR/hero-co.lock`, O_EXCL and a heartbeat; a copy that is gone (same host) or
    silent for 60 s gives it up. `--seed` and `--operator` refuse while the app runs; `test/lock.test.js`.*
  - [x] 8.7.8 **Backups and restore** (P5, P14). Payments records in MongoDB rather than JSON files; every store under
    `DATA_DIR` listed; a documented, tested backup and restore of `DATA_DIR` and MongoDB.
    *The customers and payments accelerators keep their records with hero-co's (MongoDB, or `DATA_DIR/customers` and
    `/payments`): the customers accelerator's were in memory (P14, found here), so a restart lost customers, consent and
    the unsubscribe list, and a reset email to an existing person failed. People with a lost customer are linked again.
    `node app.js --backup` / `--restore`; `production.md` "What is where"; `test/stores.test.js`, `test/backup.test.js`.*
    - [ ] **[accl]** The customers accelerator's dispatch queue is still memory: a communication queued at a restart
      stays `queued`. Re-enqueue them at start (or a persistent queue).

  *Soon after launch*
  - [x] 8.7.9 **No takeover through sign-up** (S3, S4). GitHub or Google never links into an unverified password
    account without ending its password and sessions; sign-up never replaces a core credential hero-co did not make.
    *2026-12-04: `auth.js` `endUnverifiedPassword` before a GitHub or Google link; a sign-up onto a credential with no person
    needs its password (`test/takeover-signup.test.js`, `test/takeover-link.test.js`).*
  - [ ] 8.7.10 **Operators sign in with a second factor** (S7, P12). TOTP or WebAuthn for operators; no automatic
    GitHub or Google link to an operator account; an idle timeout for operator sessions. **[core]** for the factor.
  - [ ] 8.7.11 **Builds cannot reach the private network** (S5). Public Git URLs to private, loopback or link-local
    addresses refused; clones without redirects, inside the build sandbox. **[infra]**
  - [ ] 8.7.12 **Observability** (P8). A one-line JSON access log, error reporting, metrics, handlers for unhandled
    rejections, and a restart policy in the documented run command.
    *Partly, 2026-12-04: `src/platform/observe.js` writes one JSON line per request (method, path without the query, status,
    time, `X-Request-Id`) and one per error with its stack; unhandled rejections and exceptions are logged and exit 1;
    `production.md` gives `--restart unless-stopped`. Open: an error-reporting service, metrics (none exposed yet).*

  *As volume grows*
  - [ ] 8.7.13 **Queries by field, with indexes** (P6), not whole collections; no session lookup for static files;
    used and expired tokens purged.
  - [ ] 8.7.14 **Deleting and exporting data** (P9): workspace deletion, person deletion and export, retention for
    tokens, deploy records and the audit trail.
  - [ ] 8.7.15 **Reproducible, traceable images** (P10): the base image pinned by digest, the core and accelerator
    commits recorded as labels, actions pinned by SHA, the lockfile enforced.
  - [ ] 8.7.16 **The low findings**: sign-in timing (S8), targeted lockout (S9), core's session tokens hashed (S10,
    **[core]**), the CSRF 500 (S11), a cap on event streams (S12), `passport-azure-ad` out of core (S13, **[core]**),
    a shutdown deadline (P11), the operator rail's cross-origin frame (P13).
    *Done 2026-12-04, each with a test: S8 (an unknown email runs a bcrypt check against a decoy account, so the timing
    does not say which emails exist; sign-up still says so, as the audit allowed: `test/low-findings.test.js`), S9 (the
    guess limit is keyed on the email and the address together: `test/accounts.test.js`), S11 (the CSRF comparison works on
    bytes: `test/low-findings.test.js`), S12 (five open event streams per person, `EVENT_STREAMS_PER_PERSON`), P11 (a
    shutdown deadline, `SHUTDOWN_TIMEOUT_MS`), P13 (the embedded page's cross-origin read is caught). Still open:
    S10 and S13 are in core (`[core]`), and the per-IP stream cap and the general API rate limit need the Redis limiter
    (8.3).*

**Exit check:** a stranger signs up, deploys a repo and reads its logs in under 5 minutes, in any of the four regions,
and pays for it with a card; and every Critical and High finding of the production readiness audit (8.7.1–8.7.8) is
closed.

## Phase 9 — Beyond v1

Ordered by expected value; each needs a decision first.

- [ ] 9.1 Sandbox Groups (Beta): isolated short-lived compute for untrusted code (`[SANDBOX]`; a new infra spec).
- [ ] 9.2 Preview environments per pull request.
- [ ] 9.3 Alerting and paging; log drains.
- [ ] 9.4 Autoscaling rules editor.
- [ ] 9.5 GitLab and Bitbucket; Docker image and public Git URL sources fully supported.
- [ ] 9.6 SSO/SAML and fine-grained roles.
- [ ] 9.7 Support inbox for customers through the customers accelerator's contact-centre module (its phase 3).

## Designs still needed

Sign in, verify email, forgot password; Projects; workspace-wide Deploys, Metrics and Logs; Environment groups;
GitHub; Billing; Settings and Members; create forms and detail pages for Static Site, Private Service, Worker, Cron
Job, Workflow, Postgres, Key Value and Sandbox Group; the Deploys, Environment, Scaling and Settings tabs of a
service; confirm-delete dialog; empty and error states; the operator fleet view. Phases build these from the
`.nj-` components first and restyle when a design arrives.
