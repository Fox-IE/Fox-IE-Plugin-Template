# Agent and contributor guide

This repository is a public GitHub template for an **external FOX-IE plugin** built on `@fox-ie/sdk`. The shipped example plugin id is `example`. After a rename, every path, env toggle, schema, and log slug below uses the new `<id>`.

## Layout

| Path | Role |
| --- | --- |
| `src/plugin.ts` | Client-safe manifest (`definePlugin`). Ships to the browser. No server imports and no secret env names |
| `src/plugin.server.ts` | Server hooks (`definePluginServer`): `onComposerSubmit`, `onPostEvent`, optional `cardData` and links |
| `src/plugin.client.ts` | Lazy client module (`definePluginClient`): card, composer form, and optional Settings sections |
| `src/lib/` | Client-safe shared helpers |
| `src/lib/server/` | Server-only modules (database, logger) |
| `src/lib/server/db/schema.ts` | Plugin-owned tables in `pgSchema('<id>')` |
| `src/lib/server/log.ts` | `createPluginLogger('<id>')` — logs under `fox-ie-<id>` |
| `src/routes/` | Pages and APIs. Synced into the host at `src/routes/<id>/`. Import plugin modules by **package name**, never by relative path |
| `drizzle/` | SQL migrations for the plugin schema. First file: `0000_fennec.sql`. Journal: `drizzle/meta/_journal.json` |
| `package.json` | `foxie.id`, `foxie.external: true`, `foxie.riskAllowances` for risky capabilities |

Routes, schema, env toggle, and package name all follow the plugin id. The host enable toggle is `FOX_IE_PLUGIN_<ID>_ENABLED` (`<ID>` is the id uppercased, hyphens as underscores).

## SDK-only boundary

Import FOX-IE code only from:

- `@fox-ie/sdk` — client-safe helpers and types
- `@fox-ie/sdk/server` — server-only host APIs (`db`, `createPluginLogger`, access gates)
- `@fox-ie/sdk/ui` — client UI (`PluginShell` and related)

Do not import `@fox-ie/core`, `@fox-ie/ui`, `$lib`, or another plugin. `foxie.external: true` and a compatible `sdkVersion` are required. `npm run check` runs `foxie-plugin-check` (SDK-only imports, `sdkVersion`, risk scan) and `svelte-check`.

## Validation

| Command | What it runs |
| --- | --- |
| `npm run check` | `foxie-plugin-check` and `svelte-check` |
| `npm test` | Vitest unit tests, hook tests, and an axe WCAG 2.1 AA scan of the card and composer form |
| `npm run test:watch` | Vitest watch mode |

Use Node 24 (`.nvmrc`). Run `npm run check` after TypeScript or Svelte changes.

## Develop against a local host

From a FOX-IE checkout (not from this repository):

```bash
npm run plugin:dev -- <template path>
```

Add `--migrate` to apply plugin migrations, or `--build` for a production build. The harness links the checkout, enables `FOX_IE_PLUGIN_<ID>_ENABLED`, and restores host generated files on exit.

## Documentation

- [README.md](README.md) — rename checklist, layout, host harness, checks, releases, and [Rules for external plugins](README.md#rules-for-external-plugins)
- Cursor rules in this repo encode those README rules. Do not contradict the README

When implemented behavior changes, update the README (and any other docs in this repository) in the same change. This template has no Help-center tree.

## Cursor rules

Exactly one new always-on rule besides the existing versioning rule. Everything else is glob-scoped.

| File | Scope |
| --- | --- |
| `.cursor/rules/agent-entry.mdc` | Always — read this file and the matching scoped rule |
| `.cursor/rules/semantic-versioning-and-changelog.mdc` | Always — semver, Conventional Commits, `fox-ie-example-vX.Y.Z` until the id is renamed |
| `.cursor/rules/sdk-plugin-contract.mdc` | `src/**`, `package.json` |
| `.cursor/rules/schema-and-migrations.mdc` | `src/lib/server/db/**`, `drizzle/**` |
| `.cursor/rules/testing.mdc` | Tests |
| `.cursor/rules/svelte-5-component-conventions.mdc` | Svelte components |
| `.cursor/rules/accessibility-wcag21aa.mdc` | UI and axe tests |
| `.cursor/rules/api-route-handlers.mdc` | `src/routes/api/**/+server.ts` |
| `.cursor/rules/security-invariants.mdc` | Server, hooks, manifest, routes |
| `.cursor/rules/docs-sync.mdc` | `README.md` and docs |

## Habits

- Search this repository for an existing pattern before adding a new module or API.
- After substantive TypeScript or Svelte edits, run `npm run check` and `npm test`.
- Place new tests in colocated `tests/` folders next to the code under test.
- Keep `{index}_{name}.sql` migration filenames and the journal `tag` in sync.
