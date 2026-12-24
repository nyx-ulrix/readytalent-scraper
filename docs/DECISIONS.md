# Architecture decision records

The decisions that shape the code, with what each one costs. They were written up on 24 December 2026 from the code and commit history. Dates are when each change landed.

| # | Decision | Status |
| --- | --- | --- |
| [1](#adr-1-a-desktop-app-that-serves-its-own-interface-over-the-local-network) | A desktop app that serves its own interface over the local network | Accepted |
| [2](#adr-2-read-readytalent-from-inside-the-signed-in-page) | Read ReadyTalent from inside the signed-in page | Accepted |
| [3](#adr-3-keep-the-portal-session-in-memory-and-encrypt-the-sign-in) | Keep the portal session in memory and encrypt the sign-in | Accepted |
| [4](#adr-4-check-ai-output-with-fixed-rules) | Check AI output with fixed rules | Accepted |
| [5](#adr-5-ai-runs-only-when-the-user-clicks) | AI runs only when the user clicks | Accepted |
| [6](#adr-6-refuse-stale-saves-and-replay-local-changes) | Refuse stale saves and replay local changes | Accepted |
| [7](#adr-7-store-everything-and-choose-what-to-show) | Store everything and choose what to show | Accepted |
| [8](#adr-8-read-pasted-links-from-published-job-data) | Read pasted links from published job data | Accepted |
| [9](#adr-9-users-bring-their-own-ai-key-or-account) | Users bring their own AI key or account | Accepted |
| [10](#adr-10-fit-tailored-resumes-to-two-pages-by-measuring-them) | Fit tailored resumes to two pages by measuring them | Accepted, replaces one-page resumes |
| [11](#adr-11-stop-at-human-checks) | Stop at human checks | Accepted |

## ADR 1: A desktop app that serves its own interface over the local network

**22 September 2026**

- **Context.** ReadyTalent needs a signed-in browser session. The app should also work on a tablet.
- **Decision.** Use Electron, which includes a full browser. Its main process runs a small HTTP server on port 4242. The laptop window and any phone on the same Wi-Fi load the same React interface from it.
- **Trade-off.** One interface serves every device with no cloud account or hosting. In return, the laptop must be on, and the server has no sign-in, so the firewall must limit it to private networks.

## ADR 2: Read ReadyTalent from inside the signed-in page

**22 September 2026**

- **Context.** The portal's data sits behind SIT's sign-in, and its own API needs a token that the portal can renew with any response.
- **Decision.** Sign in through a hidden window, then run `electron/scrape.cjs` inside that page. It calls the same API the portal's own interface calls.
- **Trade-off.** The app gets structured data instead of parsing the page's HTML, and the session stays inside that page. In return, the script can't use Node, must be self-contained, and breaks if the portal changes its API.

## ADR 3: Keep the portal session in memory and encrypt the sign-in

**22 September 2026, extended 18 December 2026**

- **Context.** Signing in automatically means keeping a university password.
- **Decision.** Encrypt the sign-in with the operating system (`safeStorage`: DPAPI on Windows, Keychain on macOS) in `creds.bin`. The local server never returns it. The portal window uses an in-memory session, so its cookies disappear when the app closes. Since version 1.4.0, a password SIT rejects isn't tried again, so the account isn't locked.
- **Trade-off.** Another device can't fetch the password. In return, each launch signs in again, and the saved sign-in can't be moved to another computer.

## ADR 4: Check AI output with fixed rules

**24 September 2026, tightened 25 September 2026**

- **Context.** A language model can invent facts, and a second model pass can miss them. In early versions, bullets and numbers from one project also ended up under another.
- **Decision.** Every tailored resume goes through a fact-check pass and then `src/ground.ts`, which has no AI in it. Employers, titles, dates and contacts are restored from the original. Invented entries are dropped. A bullet goes back to its original wording if it uses a number or name that isn't in its own entry or the notes. Skills must appear in the user's text.
- **Trade-off.** The rules give the same answer every time and are covered by `test/ground.test.ts`. In return, a good rewrite is sometimes undone, and each document costs two AI calls. Cover letters get the fact-check pass but not the entry-by-entry rules.

## ADR 5: AI runs only when the user clicks

**24 September 2026**

- **Context.** AI calls use tokens, which can cost money on the user's key.
- **Decision.** Nothing calls the AI automatically. Each AI button is marked ✦ and names the provider and model before it runs. The question can be turned off in Settings.
- **Trade-off.** Costs are predictable. In return, preparing several applications takes more clicks. The bulk "Tailor resumes for these N" action was added later for that case.

## ADR 6: Refuse stale saves and replay local changes

**26 September 2026**

- **Context.** The laptop, a phone and a tablet edit the same data. A device that had been asleep could overwrite newer changes.
- **Decision.** The laptop copy has a revision number. A save based on an older revision gets a 409. The device then fetches the latest copy, applies its own changes again and retries.
- **Trade-off.** Data isn't lost to an old tab, and no database is needed. In return, each save sends the whole state, and if two devices change the same field, the later save wins.

## ADR 7: Store everything and choose what to show

**25 September 2026**

- **Context.** A resume has limited space, but leaving details out of the source means the AI can't use them for a job where they matter.
- **Decision.** Keep every entry the user adds. Tailoring ranks them and shows at most 3 projects, 2 leadership roles and 18 skills (`src/limits.ts`). The base resume shows everything.
- **Trade-off.** Nothing is lost when a job needs a different selection. In return, users have to rank their entries to get the best result.

## ADR 8: Read pasted links from published job data

**25 September 2026**

- **Context.** Reading a pasted job page with AI would need a key and tokens for each link.
- **Decision.** Read the schema.org `JobPosting` data that job sites publish for search engines. LinkedIn links use its public guest page. Other pages fall back to their title and visible text.
- **Trade-off.** It works with no key and at no cost. In return, sites that publish no data give a thinner result, and the user can paste the text instead.

## ADR 9: Users bring their own AI key or account

**22 September 2026, extended 5 October 2026**

- **Context.** The app has no server of its own to hold or pay for a shared key.
- **Decision.** Users paste a key for one of five providers, and calls go straight from the device to that provider. Since version 1.3.0 they can also use their own signed-in Gemini CLI or Claude Code, which the laptop runs in an empty temporary folder.
- **Trade-off.** No key ships with the app and no third party sees the resume except the chosen provider. In return, setup takes an extra step, and keys are kept unencrypted in the app's data on each device.

## ADR 10: Fit tailored resumes to two pages by measuring them

**6 October 2026, replaces one-page resumes from 25 September 2026**

- **Context.** Version 1.1.0 scaled each resume to one page with a CSS transform. A transform doesn't change layout, so it can't produce page breaks that match the print.
- **Decision.** Let tailored resumes run to two pages. The app measures the real layout and uses CSS `zoom` to find the largest size that fits, never below 8 pt. If that isn't enough, it tightens the spacing and then shows fewer bullets.
- **Trade-off.** The preview's page breaks match the PDF, and the text stays readable. In return, the fitting code in `src/Resume.tsx` is one of the more complex parts of the app, and it depends on Chromium's handling of `zoom`.

## ADR 11: Stop at human checks

**24 September 2026**

- **Context.** LinkedIn limits guest searches, and Indeed shows human-verification pages.
- **Decision.** Search only the ticked terms, only when asked, with a random pause between pages. When a board pushes back, stop searching it for that run and tell the user. Indeed's full descriptions are left alone, because they sit behind a check.
- **Trade-off.** The app stays polite to both sites. In return, a search can end early and Indeed jobs have only a short summary.
