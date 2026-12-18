# Local API reference

AutoResume's desktop app (`electron/main.cjs`) runs a small HTTP server on **port 4242**, bound to all network interfaces so a phone or tablet on the same Wi-Fi can use it. The laptop window loads `http://127.0.0.1:4242/` and uses the same API. All bodies are JSON. Nothing here is a public web service: it only exists while the app is open.

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/api/state` | | Your saved state (`State` in `src/types.ts`) or `null` |
| PUT | `/api/state` | A full `State` with the `_rev` it was based on | `{ ok, rev }`, or `409 { error: "stale", rev }` if another device saved first |
| GET | `/api/jobs` | | ReadyTalent jobs (`Job[]`) |
| GET | `/api/board-jobs` | | LinkedIn / Indeed results (`Job[]`) |
| GET | `/api/meta` | | `{ employmentTypes, programmes }` copied from the portal |
| GET | `/api/fx` | | `{ at, updated, rates: { USD: 1.30, … } }` SGD per unit of each currency, cached 12 hours |
| GET | `/api/info` | | `{ lan: ["http://192.168.x.x:4242", …] }` addresses for phones |
| POST | `/api/geocode` | `{ queries: string[≤25], region }` | `{ results: { [query]: { lat, lon, label } \| null } }` (OneMap, then Nominatim; cached in `geocache.json`) |
| POST | `/api/posting` | `{ url }` | `{ job }` read from a job page's published data, no AI |
| POST | `/api/page-text` | `{ url }` | `{ text }` the visible text of a page (used to import a portfolio or LinkedIn page) |
| POST | `/api/clear-results` | `{ scope: "all"\|"readytalent"\|"boards"\|"linkedin"\|"indeed", keep: id[] }` | `{ removed }` |
| GET | `/api/ai-account/status?tool=gemini-cli\|claude-code&test=1&model=` | | `{ installed, version?, signedIn?, note? }` |
| POST | `/api/ai-account` | `{ tool, model, prompt, system, json, file? }` | `{ text }` from Gemini CLI or Claude Code on the laptop |
| GET | anything else | | The built UI from `dist/` |

Errors come back as `{ error: "message" }` with status 400.

## Saving from several devices

Every `PUT /api/state` carries the revision it started from. If the laptop copy is newer, the save is refused with 409; the device fetches the latest copy, re-applies its own change and tries again (`src/store.ts`). See the sequence diagram in [ARCHITECTURE.md](ARCHITECTURE.md#flow-saving-changes-from-several-devices).

## Desktop-only bridge (`window.desktop`)

Exposed by `electron/preload.cjs` to the laptop window only (phones don't have it, so those buttons are hidden there):

| Call | What it does |
|---|---|
| `openPortal()` | Shows the ReadyTalent window |
| `scrape()` | Signs in and scrapes ReadyTalent (retrying up to 3 times if the portal hangs); returns `{ added, total, applications, markedApplied, markedRejected }`; progress via `onProgress(cb)` |
| `searchBoards(opts)` / `stopBoards()` | LinkedIn / Indeed search; progress via `onBoardsProgress(cb)` |
| `showBoardWindow()` | Shows the hidden search window (e.g. for Indeed's check) |
| `removeBoardJobs(ids)` | Deletes board results |
| `setCreds(user, pass)` / `getCreds()` | Saves the SIT sign-in encrypted (DPAPI / Keychain); `getCreds` returns only the username and, if SIT rejected the saved password, why |
| `getAutoScrape()` / `setAutoScrape({ enabled, time })` | The nightly ReadyTalent scrape: on/off, Singapore time `HH:MM`, last run and result |
| `savePdf(name)` | Prints the current resume or letter to an A4 PDF |
| `accountTool(tool, action)` | Opens a terminal to install or sign in to Gemini CLI / Claude Code |

## AI providers

AI calls with an API key go **straight from the device to the provider** (`src/ai.ts`): Gemini (`generativelanguage.googleapis.com`), OpenAI (`api.openai.com`, Chat Completions or Responses), Qwen (`dashscope-intl.aliyuncs.com`), Claude (`api.anthropic.com`) and Perplexity (`api.perplexity.ai`). Keys are typed in Settings by the user and kept only on their own devices. There is no built-in or fallback key.
