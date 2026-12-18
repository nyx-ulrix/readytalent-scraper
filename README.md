# AutoResume

AutoResume pulls job listings from SIT's ReadyTalent portal, and from LinkedIn and Indeed when you ask. It turns your details into tailored, ATS-optimised A4 resumes and cover letters using Gemini, OpenAI, Qwen or Claude. Everything stays on your own computer. Runs on Windows and macOS.

> **Skills demonstrated:** TypeScript, React 19, Electron 37, Node.js, Vite · web scraping inside an authenticated session (SIT ADFS sign-in, the portal's own JSON API, LinkedIn/Indeed guest pages, JSON-LD job data) · LLM integration across five providers with bring-your-own keys, fact-grounding and rule checks against hallucination · print-accurate A4 layout and PDF export · a local LAN server with revision-checked multi-device sync · OS-level credential encryption (DPAPI / Keychain) · GitHub Actions release pipeline for Windows and macOS.

![AutoResume demo: jobs, a job with ATS keywords, Find jobs, Targets, the A4 resume, Details and Settings](docs/media/autoresume-demo.gif)

Full recording: [docs/media/autoresume-demo.mp4](docs/media/autoresume-demo.mp4) · More docs: [How-to guide](docs/GUIDE.md) · [Local API reference](docs/API.md) · [Troubleshooting and FAQ](docs/TROUBLESHOOTING.md) · [Architecture](docs/ARCHITECTURE.md)

| Jobs | A job with ATS keywords | Find jobs |
| --- | --- | --- |
| ![Jobs list](docs/media/01-jobs.png) | ![Job detail](docs/media/02-job-detail.png) | ![Find jobs](docs/media/03-find-jobs.png) |
| **Pay in another currency, shown in SGD** | **ReadyTalent's own application status** | **Targets** |
| ![Foreign pay converted to SGD](docs/media/02b-foreign-pay.png) | ![Applied job tagged Shortlisted](docs/media/08-applied-status.png) | ![Targets](docs/media/04-targets.png) |
| **Resume (A4) with availability** | **Details** | **Settings: nightly scrape** |
| ![Resume](docs/media/05-resume.png) | ![Details](docs/media/06-details.png) | ![Settings](docs/media/07-settings.png) |

Screenshots use a made-up demo profile ("Alex Tan") and made-up jobs.

## Features

- **Job sources:** SIT ReadyTalent (signs in for you), LinkedIn and Indeed search, any pasted job link or text.
- **Tailored documents:** ATS keyword match, tailored resume (up to 2 A4 pages) and cover letter (1 page) per job, four templates, hand edits, PDF export with clickable links.
- **Grounded AI:** the AI may only use facts from your resume and your own notes; a fact-check pass and fixed rules undo invented numbers, skills and employers.
- **Bring your own AI:** your own key for Gemini, OpenAI, Qwen, Claude or Perplexity, or your own Gemini CLI / Claude Code sign-in. No key ships with the app.
- **Job tracking:** save, applied, rejected, not hiring, not interested; filters by pay, skills, programme, distance (OneMap / OpenStreetMap); CSV export.
- **Synced with ReadyTalent:** each scrape also reads your ReadyTalent applications, marks those jobs applied (or rejected) and tags them with ReadyTalent's own status, e.g. "Shortlisted".
- **Nightly scrape:** optional daily ReadyTalent scrape at a time you pick, while the app is open.
- **Pay in any currency:** US$, RM, €, £, ₹ and more are converted to SGD a month at today's rate for filtering, sorting and export.
- **Closing soon:** with no job open, the jobs closing soonest are listed so you know what to apply to next.
- **Targets:** type a job title, get an example posting, search terms and a "most like this" ranking.
- **Phone and tablet:** the same UI over your home Wi-Fi, synced with the laptop.

**Tech stack:** Electron 37 · React 19 · TypeScript 5 · Vite 8 · Node.js 22+ · electron-builder · GitHub Actions · pnpm.

## Download

Get the latest version from the [releases page](https://github.com/nyx-ulrix/readytalent-scraper/releases/latest).

| Your computer | File |
| --- | --- |
| Windows 10/11 | `AutoResume-Setup-<version>-win-x64.exe` |
| Mac with an Apple chip (M1 or later) | `AutoResume-<version>-mac-arm64.dmg` |
| Mac with an Intel processor | `AutoResume-<version>-mac-x64.dmg` |

Not sure which Mac you have? Click the Apple menu () → **About This Mac**. "Chip: Apple M…" means the arm64 file; "Processor: Intel" means the x64 file. The `.zip` files contain the same Mac apps for anyone who prefers them over a disk image.

## Install on Windows

1. Run the installer.
2. If a blue "Windows protected your PC" box appears, click **More info** → **Run anyway**. It appears because the app is not signed by a paid publisher.
3. If Windows Firewall asks, tick **Private networks** and allow AutoResume if you want to use it from a phone or tablet.

## Install on macOS

1. Open the downloaded `.dmg` and drag **AutoResume** into **Applications**, then eject the disk image.
2. Open Applications and double-click AutoResume.
3. The app is not notarised by Apple, so macOS blocks the first launch. It is safe to allow:
   - **macOS 15 Sequoia or newer:** close the warning, go to **System Settings → Privacy & Security**, scroll down and click **Open Anyway** next to AutoResume, then confirm with your password or Touch ID.
   - **Older macOS:** right-click AutoResume in Applications → **Open** → **Open**.
   - **If it says the app "is damaged and can't be opened":** open Terminal (Cmd + Space, type Terminal), paste this line, press Return, then open the app normally:

     ```bash
     xattr -dr com.apple.quarantine /Applications/AutoResume.app
     ```

4. If macOS asks whether AutoResume may accept incoming network connections, click **Allow** if you want to use it from a tablet. Otherwise either choice is fine.

On a Mac, closing the window does not quit AutoResume, so a tablet can still connect. Click its Dock icon to reopen it, or press Cmd + Q to quit.

## First-time setup (Settings tab)

1. **AI key.** Choose a provider and paste its API key (or just press any ✦ button: if no key is saved, a box asks for one and then carries on). Gemini has a free key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey); OpenAI, Qwen and Claude also work. You can pick the exact model, and the list shows each model's price per million tokens.
2. **ReadyTalent sign-in.** Enter your SIT email and password once. They are encrypted on your computer (Windows account protection or the Mac Keychain) and used only to sign in to ReadyTalent for you. On a Mac, click **Always Allow** if it asks about the Keychain.
3. **Your details.** Upload your current resume (PDF, photo or `.md`) or type everything in, then check the fields. Fill in Portfolio, LinkedIn and GitHub separately.
4. **More about you.** Add facts the AI may use that are not on your resume, such as "Fluent in English and Mandarin". The AI may only use facts from your resume and this box.
5. **Job preferences.** Pick your employment type and programme so the ReadyTalent list shows jobs relevant to you.

## Using it

- **ReadyTalent tab:** press **Scrape ReadyTalent**. It signs in and saves every job with title, company, pay, skills needed and description. Filter by type, programme, pay and skills.
- **Location and distance (every job list):** the search box also matches locations. Type a place in **Near** (postcode, street or MRT station), set **within [number] km**, and press Go to see only jobs within that distance, with the distance on each job and a **Nearest first** sort. Addresses are looked up with Singapore's OneMap, then OpenStreetMap, once each and cached; the first lookup of a long list can take a few minutes. Jobs listed only as "Singapore" or "Remote" have no address to measure and are hidden while a distance is set. Pay is filtered by typing a minimum monthly amount (yearly and hourly pay are converted).
- **Find jobs tab (all the scraping tools):** scrape ReadyTalent, search LinkedIn and Indeed, target a job title, or paste a posting. Browse and filter everything you've scraped on the **Jobs** tab.
- **LinkedIn / Indeed search:** add the roles you want or type terms like "project manager, technical sales", set filters (job type, remote/hybrid, experience level, companies, pay) and press **Search**. Nothing is fetched until you press Search.
- **Targets tab (a specific job title):** type a title such as "Forward Deployed Engineer" and press **✦ Generate posting**. The AI writes a typical posting for that role (an example, not a real job), the search terms that find it and the jobs that are really the same work under other titles, and its key skills. **Search jobs like this** searches just those terms, and the sort option **Most like: <title>** ranks every result by how closely it matches.
- The jobs found are kept under that title, with their full details, in the Targets tab (pick the title from the dropdown).
- **Your ranking (Details tab):** drag ⠿ to order projects, experience, other entries and sections (#1 is what you most want to showcase); tailored resumes prefer your higher-ranked ones when they're relevant enough. Tick **Only if very relevant** on entries you don't find impressive: they're left out unless they closely match the job, and your base resume shows everything.
- **Update your details (Details tab):** add what's new from a newer resume, your portfolio or LinkedIn page, or pasted text. Nothing you already have is removed or reworded; new jobs, projects, bullet points and skills are added below yours, and **Undo** puts everything back.
- **Applied and rejected:** mark a job applied, and later rejected; lists tag them and the filter shows applications still waiting to hear or rejected. Scraping ReadyTalent also marks jobs you applied to there (and rejections) and shows ReadyTalent's status, such as **Shortlisted** or **Offered**, on the tag. Marks are only added, never removed.
- **Nightly scrape (Settings):** tick **Scrape every night at** and pick a Singapore time. It runs while AutoResume is open, using your saved sign-in. If SIT rejects the saved password, AutoResume stops trying it (so your SIT account isn't locked) and Settings says so until you save the right one.
- **Pay in other currencies:** pay quoted in another currency shows "≈ S$… / month" next to it, using today's exchange rate (open.er-api.com, cached for 12 hours). The minimum-pay filter, pay sort and CSV export (a "Pay (SGD / month)" column) all use SGD.
- **Closing soon and fetched dates:** with no job open, the right side lists the jobs closing soonest; each job shows when AutoResume first fetched it.
- **Availability (Details tab):** fill in **Available for internship** (e.g. "May – Aug 2027 (full-time)") and it appears under your contact line on resumes, and cover letters mention it.
- **Not interested / Clear results (Jobs tab):** ✕ on a job row (or ✕ Not interested) hides a job for good (Filters → Show removed brings it back). **Clear results…** deletes scraped results from all sources or just ReadyTalent, LinkedIn or Indeed, always keeping jobs you saved, applied to, pasted, or made a resume or letter for.
- **Export:** the **Export** button on any job list saves the jobs your filters show as a CSV spreadsheet (Excel / Google Sheets).
- **Filters are remembered:** each job list keeps its filters, search text and sort between sessions.
- **Paste a job posting (Find jobs tab):** paste a link to a posting (LinkedIn, MyCareersFuture, company career pages and most job sites) and it is read and saved straight away, no AI: title, company, pay, location, job type, deadline, description and skills. Paste several links at once (one per line, or a table copied from a spreadsheet) and each is read and saved, with **✦ Tailor resumes for these N** to tailor them all in one go. Or paste a posting's text and press **✦ Add with AI**, or **Add without AI** with a title you type. Pasted jobs go into **Saved** and work like any other job. Links are read by the laptop app (also when you paste on the tablet); sites behind a bot check are not worked around, so copy the text instead.
- **On any job:**
  - ✦ **ATS keywords** lists what the job asks for. Tap a keyword once for "I have this" or twice for "leave out".
  - ✦ **Tailor resume** and ✦ **Cover letter** write versions for that job; you stay on the job page.
  - Anything marked ✦ uses the AI. It asks first because it uses API tokens, which may cost money on paid keys.
- **Resume tab:** pick a version and a template (Standard is the default), press **Edit** to change wording by hand without regenerating, then **Save PDF (A4)**. Links in the PDF are clickable.
- **Base resume vs tailored:** your base resume shows everything you've entered, over as many A4 pages as it needs. Tailored resumes use up to two A4 pages and cover letters one page, never below 8 pt: longer content is shrunk, then spaced more tightly, then shown with fewer bullet points per entry (the Resume tab says how many were left off). Tailored resumes show at most 3 projects, 2 leadership roles and 18 technical skills, picked for the job.
- **Save** and **Mark applied** keep track of jobs in the **Saved** and **Applied** tabs.

## AI: API key or your own account

Settings → AI → Provider:

- **API key** providers: Google Gemini, OpenAI, Qwen, Claude (Anthropic) and Perplexity. Paste a key from the provider's site.
- **Your own account, no key:** *Gemini, signed in with Google* (free daily quota through Google's **Gemini CLI**) or *Claude, signed in with your Claude account* (your Pro/Max plan through **Claude Code**). Choose it, then use **Install** and **Sign in** in the panel that appears (a terminal window opens on the laptop; for Gemini choose "Login with Google"), and press **Test**. AI requests run through the tool on the laptop in an empty temporary folder, also when you use AutoResume from a phone or tablet. Google may use free-tier Gemini prompts (which include your resume) to improve its products.

Perplexity only works with an API key: it has no official sign-in tool, and AutoResume doesn't automate any provider's chat website.

## Use it from a phone or tablet (optional)

Keep AutoResume open on your laptop with the phone or tablet on the same Wi-Fi. Settings → **Phone and tablet access** shows an address like `http://192.168.1.20:4242`; open it in the phone's browser and use **Add to Home Screen** (Safari: Share → Add to Home Screen). The layout fits phone screens. Phones and tablets share your details and jobs with the laptop and can generate resumes and cover letters; use **Print / Save PDF** for A4 output. Scraping and searching run on the laptop.

If the page won't load on the phone, Windows Firewall is usually blocking it on your home network: open **Windows Security → Firewall & network protection → Allow an app through firewall**, click **Change settings**, and tick **Private** next to **autoresume**. Also make sure the phone is on the same Wi-Fi (not mobile data or a guest network).

Your data stays on your devices. Only the text you choose to send to your AI provider leaves them.

## How it works

```mermaid
flowchart LR
  subgraph Devices["Your devices"]
    W["Laptop window"]
    P["Phone / tablet<br/>same Wi-Fi"]
  end
  subgraph Laptop["Laptop: AutoResume (Electron)"]
    S["Local server :4242<br/>UI + JSON API"]
    SC["Scrapers<br/>ReadyTalent, LinkedIn,<br/>Indeed, pasted links"]
    ACC["Signed-in AI<br/>Gemini CLI / Claude Code"]
    D[("Your data<br/>stays on the laptop")]
  end
  W --> S
  P --> S
  S --> D
  S --> SC
  S --> ACC
  SC --> J["Job sites"]
  W & P -. "API key" .-> AI["AI providers"]
  ACC --> AI
```

Full diagrams (code map, tailoring and grounding, multi-device saving, scraping, page fitting, AI routing, releases): **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

**ReadyTalent.** The app opens the portal in a hidden, in-memory window (a fresh session every launch), signs in through SIT's ADFS page with your saved login, calls the portal's own job API and saves the jobs in the app's data folder. Re-scraping only fetches new jobs. If sign-in needs you (wrong password, MFA), the window is shown so you can finish, then press Scrape again. The Employment Types and Programmes filters are copied from the portal's own search page.

**LinkedIn and Indeed.** Only ticked search terms are searched, and only when you press Search, in a hidden browser window with pauses between pages. LinkedIn jobs include the full description; Indeed jobs include the summary, pay and tags from its search page, because Indeed keeps full descriptions behind a human-verification check. Results can be filtered by source, job type, working mode, level, company and pay (compared per month, so yearly and hourly pay line up).

**Resume import and templates.** Upload accepts PDF, images and Markdown; the chosen AI provider reads and OCRs them. **Download .md template** exports your details in AutoResume's Markdown format, which re-imports exactly with no AI key. Templates: Standard (Times New Roman, ruled headings, location and dates on the right), Classic, Modern and Compact. You can add custom sections (Competition, Leadership…) and labelled skill lines (Soft Skills, Interests…).

**Grounded AI.** Keywords, tailored resumes and cover letters get your resume as Markdown plus your "More about you" notes. The AI works soft skills and languages into keywords and bullets where your text supports them. Every result then goes through a fact-check pass and a fixed rule check: employers, schools, titles, locations and dates stay as you wrote them, bullets that add numbers you never wrote are undone, and skills or items that do not appear in your text are dropped.

**Models.** Settings lists every model your key can see, split into text models and others, with list prices per 1M tokens (from OpenRouter's public price list) and an on-demand online check. OpenAI models that only work on the Responses API (Codex, "-pro") are routed there automatically.

**Editing and links.** The resume header always uses your current phone, email, portfolio, LinkedIn and GitHub, even on older tailored versions. Every email, phone number, website and URL on resumes and cover letters is a real link, so it stays clickable in the PDF.

**AI only on click.** Nothing calls the AI automatically. Every AI action is marked ✦ and asks for confirmation, naming the provider and model and warning that it consumes tokens. The warning can be turned off in Settings.

## Platforms and services

What AutoResume runs on, what it connects to, and what each needs. Nothing else is contacted, and your data stays on your laptop.

**Where it runs**

| Platform | What for | Needed? |
|---|---|---|
| Windows 10/11 (64-bit) | The desktop app (installer from Releases) | One of Windows or macOS |
| macOS (Apple Silicon or Intel) | The desktop app (dmg/zip from Releases) | One of Windows or macOS |
| Phone or tablet browser (Safari, Chrome…) on the same Wi-Fi | Use AutoResume away from the laptop; it talks to the laptop's local server on port 4242 | Optional; the laptop app must be open, and Windows Firewall must allow it on Private networks |

**Job sources**

| Service | Where | What for | Needed? |
|---|---|---|---|
| SIT ReadyTalent + SIT sign-in (ADFS) | `readytalent2.singaporetech.edu.sg` | ReadyTalent job postings | An SIT student account (sign-in saved encrypted with Windows DPAPI / the macOS Keychain) |
| LinkedIn (public guest job pages) | `www.linkedin.com/jobs-guest/…` | LinkedIn search, job details, LinkedIn links you paste | No account |
| Indeed (public search pages) | `<country>.indeed.com`, e.g. `sg.indeed.com` | Indeed search results (summary, pay, tags) | No account |
| Any job website | The link you paste | Reads the posting's published job data (title, company, pay, dates) | No account; sites behind a bot check need the text pasted instead |

**Maps (distance filter)**

| Service | Where | What for | Needed? |
|---|---|---|---|
| OneMap (Singapore Land Authority) | `www.onemap.gov.sg` | Coordinates for Singapore addresses, postcodes and MRT stations | No account |
| OpenStreetMap Nominatim | `nominatim.openstreetmap.org` | Fallback for broader places; about 1 request a second, results cached on the laptop | No account |

**AI (pick one in Settings → AI)**

| Provider | Where | How you sign in | Needed? |
|---|---|---|---|
| Google Gemini API | `generativelanguage.googleapis.com` (key from `aistudio.google.com`) | API key | One AI option is needed for ✦ features |
| OpenAI API | `api.openai.com` | API key | " |
| Qwen (Alibaba DashScope) | `dashscope-intl.aliyuncs.com` | API key | " |
| Claude (Anthropic API) | `api.anthropic.com` | API key | " |
| Perplexity | `api.perplexity.ai` | API key | " |
| Gemini, signed in with Google | **Gemini CLI** on the laptop (`npm install -g @google/gemini-cli`), Google's servers | Your Google account (free daily quota) | " |
| Claude, signed in with your Claude account | **Claude Code** on the laptop, Anthropic's servers | Your Claude Pro/Max plan | " |
| Exchange rates (open.er-api.com) | `open.er-api.com/v6/latest/SGD` | Converts pay in other currencies to SGD | No account; cached 12 hours |
| OpenRouter public price list | `openrouter.ai/api/v1/models` | Shows model prices in Settings | No account; optional |

**Building and releasing**

| Platform | What for |
|---|---|
| Node.js 22.6+ (CI uses 24) and pnpm 11 | Install, test, build (`package.json` pins the pnpm version) |
| Electron 37, React 19, Vite 8, TypeScript 5.7, electron-builder 26 | App shell, UI, bundling, installers |
| GitHub (`nyx-ulrix/readytalent-scraper`) | Source code, issues |
| GitHub Actions (`windows-latest`, `macos-latest`, `ubuntu-latest`) | Builds the Windows and Mac installers on each `v*` tag and publishes the release |
| GitHub Releases | Where the installers are downloaded from |

## Development

```bash
pnpm install
pnpm start                     # build + run the desktop app
pnpm dev                       # browser-only UI on :5173 (proxies /api to a running desktop app)
pnpm test                      # all self-checks
pnpm run dist:win              # Windows installer -> release/
pnpm run dist:mac              # macOS dmg + zip (arm64, x64); must run on a Mac
git tag v1.2.3 && git push --tags  # CI builds Windows + macOS and publishes a GitHub release
```

Self-checks (`pnpm test`; the `.ts` tests need Node 22.6 or newer) are listed with what they cover in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#tests).

Files: `electron/main.cjs` (LAN server and API on :4242, ReadyTalent sign-in, geocoding, PDF), `electron/scrape.cjs` (runs inside the signed-in portal page), `electron/boards.cjs` (LinkedIn/Indeed search, pasted links), `electron/accountai.cjs` (signed-in Gemini CLI / Claude Code), `src/App.tsx` (tab shell), `src/pages/*.tsx` (one file per tab: Jobs, FindJobs, Targets, ResumeTab, Settings, Details), `src/jobTasks.ts` (per-job AI tasks), `src/appShared.ts` + `src/ui/common.tsx` (shared helpers and UI), `src/store.ts` (revision-checked state sync), `src/ai.ts` (providers, prompts, keywords, tailoring, cover letters), `src/ground.ts` (fact guard), `src/limits.ts` (what each resume shows), `src/merge.ts` (update details without overwriting), `src/Resume.tsx` + `src/styles.css` (A4 templates and pagination), `.github/workflows/release.yml` (release builds).

**Code map (graphify).** `graphify-out/` holds a knowledge graph of this codebase built with [graphify](https://github.com/safishamsi/graphify): open `graphify-out/graph.html` in a browser for an interactive map, read `graphify-out/GRAPH_REPORT.md` for the summary (key modules, clusters, surprising links), or use `graph.json` with graphify's `query` / `path` / `explain` commands.
