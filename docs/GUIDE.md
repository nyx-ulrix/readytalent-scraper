# How-to guide

Step-by-step walkthroughs. For what each screen does, see the [README](../README.md#using-it).

## Tutorial: your first tailored resume (about 10 minutes)

1. **Install** AutoResume from the [latest release](https://github.com/nyx-ulrix/readytalent-scraper/releases/latest) (Windows `.exe`, Mac `.dmg`).
2. **Add an AI key.** Settings → AI → pick **Google Gemini**, click **get key**, create a free key at aistudio.google.com and paste it into *Google Gemini API key*. Press **Refresh list**, pick a model, then **✦ Test selected**. The key stays on your computer and is sent only to Google.
3. **Add your details.** Details tab → **Replace with a resume (PDF / image / MD)**. The AI reads it into fields; check them and fill in Portfolio, LinkedIn and GitHub.
4. **Get jobs.** Find jobs → **Scrape ReadyTalent** (needs your SIT login in Settings), or search LinkedIn / Indeed, or paste a job link.
5. **Pick a job** on the Jobs tab and press **✦ ATS keywords**. Green keywords are already on your resume; click an orange one once if you really have that skill.
6. Press **✦ Tailor resume**, then **View resume**. Choose a template, press **Edit** for hand changes, then **Save PDF (A4)**.
7. Press **✦ Cover letter** for a one-page letter, and **Mark applied** once you send it.

## How to…

**Use your own Claude or Gemini account instead of a key.** Settings → AI → Provider → *Claude, signed in with your Claude account* or *Gemini, signed in with Google*. Press **Install**, then **Sign in** (a terminal opens on the laptop), then **Test**.

**Find jobs near you.** On any job list, type a postcode, street or MRT station in **Near**, set **within N km** and press Go. Sort by **Nearest first**.

**Target a job title that has many names.** Targets tab → type e.g. "Forward Deployed Engineer" → **✦ Generate posting** → **Search jobs like this**. Sort any list by **Most like: <title>**.

**Rank what the resume should show first.** Details tab → drag the ⠿ handle (or focus it and use Up/Down). Tick **Only if very relevant** for entries that should only appear on close matches.

**Add new experience without losing edits.** Details → **Update your details** from a newer resume, your portfolio page or pasted text. Nothing existing is reworded; **Undo** reverts.

**Back up or move to a new laptop.** Settings → Data → **Export backup**; on the new laptop, **Import backup**. Your SIT password is not in the backup (it is encrypted per machine); enter it again.

**Use it from a phone.** Settings → **Phone and tablet access** shows an address such as `http://192.168.1.20:4242`. Open it on a phone on the same home Wi-Fi.

**Keep jobs fresh automatically.** Settings → **Nightly scrape** → tick **Scrape every night at** and pick a time. Leave AutoResume open (minimised is fine).

**Tailor for several postings at once.** Find jobs → paste several job links at once → each is saved → **✦ Tailor resumes for these N**.

**Export jobs to a spreadsheet.** Any job list → **Export** saves what the filters show as CSV.

## For developers

```bash
pnpm install
pnpm start        # build the UI and open the desktop app
pnpm dev          # UI only on :5173, proxies /api to a running desktop app
pnpm test         # self-checks
pnpm exec tsc --noEmit -p .
pnpm run dist:win # Windows installer in release/
```

**Add an AI provider:** add it to `Provider` and `PROVIDERS` in `src/ai.ts`, a `case` in `ai()`, model listing in `listModels()`, and a key field in `KEY_OF` (`src/appShared.ts`) and `State` (`src/types.ts`).

**Add a resume template:** add the name to `Template` in `src/types.ts`, a `.tpl-<name>` block in `src/styles.css`, and the option in `src/pages/ResumeTab.tsx`.

**Release:** bump `version` in `package.json`, then `git tag vX.Y.Z && git push --tags`. GitHub Actions builds Windows and macOS installers and publishes the release.
