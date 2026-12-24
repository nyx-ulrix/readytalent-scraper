# Development guide

How to run, test, extend and release AutoResume. For how the code fits together, read the [architecture](ARCHITECTURE.md) first.

## Prerequisites

| Tool | Version |
| --- | --- |
| Node.js | 22.6 or newer (the `.ts` tests run directly in Node; the release workflow uses 24) |
| pnpm | 11.6.0, pinned in `package.json` |
| Windows or macOS | Needed to run the desktop app. macOS installers must be built on a Mac. |

There is no `.env` file. AI keys, the ReadyTalent sign-in and every preference are entered in the app.

## Run it

```bash
pnpm install
pnpm start        # build the UI and open the desktop app
pnpm dev          # UI only on :5173, proxies /api to a running desktop app
```

`pnpm dev` has no `window.desktop` bridge, so scraping, search and PDF buttons are hidden there, as they are on a phone.

The desktop app always uses port 4242 and allows one instance. If that port is taken, it shows an error and quits.

## Check a change

```bash
pnpm test                    # all self-checks
pnpm exec tsc --noEmit -p .  # type check
```

The checks are plain Node scripts with no test framework. [What each one covers](ARCHITECTURE.md#tests)

`test/boards.test.cjs` loads the `electron` package, so it fails if Electron's binary was not installed. See [Troubleshooting](TROUBLESHOOTING.md#install-and-start).

## Where things are

| Path | What it holds |
| --- | --- |
| `electron/main.cjs` | Local server and API on :4242, ReadyTalent sign-in, nightly scrape, geocoding, exchange rates, PDF export |
| `electron/scrape.cjs` | ReadyTalent extraction. Runs inside the signed-in portal page, so it can't use anything from Node. |
| `electron/applications.cjs` | Turns ReadyTalent applications into applied and rejected marks |
| `electron/boards.cjs` | LinkedIn and Indeed search, pasted links, page text |
| `electron/accountai.cjs` | Runs the signed-in Gemini CLI or Claude Code |
| `electron/preload.cjs` | The `window.desktop` bridge |
| `src/App.tsx`, `src/pages/` | Tab shell, and one file per tab |
| `src/store.ts` | Revision-checked state sync and API clients |
| `src/ai.ts` | Providers, prompts, keywords, tailoring, cover letters, import |
| `src/jobTasks.ts` | AI tasks per job, so several can run at once |
| `src/ground.ts` | The fact guard run after every AI resume |
| `src/limits.ts` | What a resume shows, and ranking |
| `src/merge.ts` | Adds new details without overwriting |
| `src/Resume.tsx`, `src/styles.css` | A4 templates, fitting and pagination |
| `src/markdown.ts`, `links.ts`, `linkify.tsx`, `geo.ts`, `pay.ts`, `csv.ts` | Small helpers, most with their own test |
| `src/appShared.ts`, `src/ui/common.tsx` | Shared helpers and interface parts |
| `test/`, `electron/*.test.cjs` | Self-checks |
| `.github/workflows/release.yml` | Release builds |

## Extend it

**Add an AI provider.** Add it to `Provider` and `PROVIDERS` in `src/ai.ts`, a `case` in `ai()`, model listing in `listModels()`, and a key field in `KEY_OF` (`src/appShared.ts`) and `State` (`src/types.ts`).

**Add a resume template.** Add the name to `Template` in `src/types.ts`, a `.tpl-<name>` block in `src/styles.css`, and the option in `src/pages/ResumeTab.tsx`.

**Change the saved state.** Add the field to `State` and `defaultState` in `src/types.ts`. `normalize()` in `src/store.ts` fills in missing fields. For a one-time change to existing data, raise `defaultsVersion` there.

## Build installers

```bash
pnpm run dist:win   # Windows installer in release/
pnpm run dist:mac   # macOS dmg and zip (arm64, x64), on a Mac only
```

## Release

1. Raise `version` in `package.json` and update `.github/release-notes.md`, which becomes the release text.
2. Commit, then tag and push:

   ```bash
   git tag vX.Y.Z
   git push origin main vX.Y.Z
   ```

3. GitHub Actions runs the checks on Windows and macOS, builds the installers, verifies the macOS ad-hoc signature, checks that every installer exists and publishes the GitHub release.

There is no automatic update in the app: users download the new installer.

## Code map

`graphify-out/` holds a knowledge graph of this codebase built with [graphify](https://github.com/safishamsi/graphify). Open `graphify-out/graph.html` in a browser for an interactive map, read [GRAPH_REPORT.md](../graphify-out/GRAPH_REPORT.md) for the summary, or use `graph.json` with graphify's `query`, `path` and `explain` commands.
