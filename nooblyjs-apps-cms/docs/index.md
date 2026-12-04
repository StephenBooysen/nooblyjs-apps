# NooblyJS CMS Documentation

The NooblyJS CMS is a multi-site content management system built on NooblyJS Core. The MVP in [mvp-spec.md](mvp-spec.md)
is built and tested. The planning documents below describe a larger CMS and are not a description of the current code.

## Using the App

- [Quick Start](quickstart.md): install, run, the URLs the service exposes, and signing in.
- [MVP Specification](mvp-spec.md): what the built version does, its data model, permissions and API.

## Planning

These describe the longer plan. Where they disagree with the MVP spec, the MVP spec wins.

- [Product Requirements](prd-cms-platform.md): features, personas, data model and rollout phases.
- [Implementation Roadmap](implementation-roadmap.md): a phased build plan and a proposed React front end, which this app does not use.
- [Development Task List](development-todo.md): tasks for each sprint, with estimates.

## Reference

- [NooblyJS Core Usage](nooblyjs-core-usage.md): service registry setup, providers, options and REST endpoints.

## Publishing Docs

The landing page lists only the docs named in `published.json`. Each entry looks like this:

```json
{ "file": "quickstart.md", "description": "Shown under the title on the landing page" }
```
