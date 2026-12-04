# nooblyjs-apps

The applications built on NooblyJS Core and its accelerators. Each folder is its own app with its own `package.json`,
README and roadmap. **Where each one stands: [ROADMAP.md](ROADMAP.md).**

| Folder | App | Port (default) |
| --- | --- | --- |
| [`nooblyjs-apps-hero-co`](nooblyjs-apps-hero-co) | NooblyJS Cloud, a hosting platform | 11010 |
| [`nooblyjs-apps-ai-factory`](nooblyjs-apps-ai-factory) | NooblyJS AI: the engineering-lifecycle platform (host and apps) | 11001 |
| [`nooblyjs-apps-ai-harness`](nooblyjs-apps-ai-harness) | `noobly`, an AI coding CLI | none (CLI) |
| [`nooblyjs-apps-ai-desktop`](nooblyjs-apps-ai-desktop) | LLM Project Desktop | 3000 from `.env.example`, 11201 without `.env` |
| [`nooblyjs-apps-cms`](nooblyjs-apps-cms) | Content management | 11011 |
| [`nooblyjs-apps-blog`](nooblyjs-apps-blog) | Blog | 11012 |
| [`nooblyjs-apps-wiki`](nooblyjs-apps-wiki) | Knowledge wiki and datasource workflows | 9101 |

## Requirements

- Node.js 24 for the AI factory, the AI harness and the desktop app (`engines.node >= 24`); Node 22.12 or later for hero-co.
- The NooblyJS repositories checked out **beside** this one, because the apps link them as local packages:
  `nooblyjs-core` (and `nooblyjs-accl`, with its accelerators, for hero-co and the factory) at `../../nooblyjs-core`
  relative to each app.

## Running an app

Each app is run from its own folder (see its README or CLAUDE.md), for example:

```bash
cd nooblyjs-apps-cms
npm install
npm run dev
```

The root `package.json` is a shortcut for the blog, CMS and wiki:

```bash
npm install            # installs the blog, CMS and wiki (postinstall)
npm run cms            # or: blog, wiki
npm test               # the CMS and wiki test suites
```

## Tests

| App | Command |
| --- | --- |
| hero-co | `npm test` (offline, node:test); `npm run test:ui` for the Playwright suite |
| ai-factory | `npm test` (host, then every app) |
| ai-harness | `npm test` |
| ai-desktop | `npm test` |
| cms | `npm test` |
| blog | `npm test` (six smoke tests) |
| wiki | `npm run tests` (Jest, from the wiki folder) |

## Status

The overview of every app, with test results and next steps, is in [ROADMAP.md](ROADMAP.md).
