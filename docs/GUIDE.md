# User guide

How to install AutoResume, set it up and use every screen. Fixes for common problems are in [Troubleshooting](TROUBLESHOOTING.md).

- [Install on Windows](#install-on-windows)
- [Install on macOS](#install-on-macos)
- [First-time setup](#first-time-setup)
- [Tutorial: your first tailored resume](#tutorial-your-first-tailored-resume)
- [How to](#how-to)
- [Every screen](#every-screen)
- [AI: API key or your own account](#ai-api-key-or-your-own-account)
- [Use it from a phone or tablet](#use-it-from-a-phone-or-tablet)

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

## First-time setup

These are in the **Settings** and **Details** tabs.

1. **AI key.** Choose a provider and paste its API key (or just press any ✦ button: if no key is saved, a box asks for one and then carries on). Gemini has a free key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey); OpenAI, Qwen and Claude also work. You can pick the exact model, and the list shows each model's price per million tokens.
2. **ReadyTalent sign-in.** Enter your SIT email and password once. They are encrypted on your computer (Windows account protection or the Mac Keychain) and used only to sign in to ReadyTalent for you. On a Mac, click **Always Allow** if it asks about the Keychain.
3. **Your details.** Upload your current resume (PDF, photo or `.md`) or type everything in, then check the fields. Fill in Portfolio, LinkedIn and GitHub separately.
4. **More about you.** Add facts the AI may use that are not on your resume, such as "Fluent in English and Mandarin". The AI may only use facts from your resume and this box.
5. **Job preferences.** Pick your employment type and programme so the ReadyTalent list shows jobs relevant to you.

## Tutorial: your first tailored resume

About 10 minutes.

1. **Install** AutoResume from the [latest release](https://github.com/nyx-ulrix/readytalent-scraper/releases/latest) (Windows `.exe`, Mac `.dmg`).
2. **Add an AI key.** Settings → AI → pick **Google Gemini**, click **get key**, create a free key at aistudio.google.com and paste it into *Google Gemini API key*. Press **Refresh list**, pick a model, then **✦ Test selected**. The key stays on your computer and is sent only to Google.
3. **Add your details.** Details tab → **Replace with a resume (PDF / image / MD)**. The AI reads it into fields; check them and fill in Portfolio, LinkedIn and GitHub.
4. **Get jobs.** Find jobs → **Scrape ReadyTalent** (needs your SIT login in Settings), or search LinkedIn / Indeed, or paste a job link.
5. **Pick a job** on the Jobs tab and press **✦ ATS keywords**. Green keywords are already on your resume; click an orange one once if you really have that skill.
6. Press **✦ Tailor resume**, then **View resume**. Choose a template, press **Edit** for hand changes, then **Save PDF (A4)**.
7. Press **✦ Cover letter** for a one-page letter, and **Mark applied** once you send it.

## How to

**Use your own Claude or Gemini account instead of a key.** Settings → AI → Provider → *Claude, signed in with your Claude account* or *Gemini, signed in with Google*. Press **Install**, then **Sign in** (a terminal opens on the laptop), then **Test**.

**Find jobs near you.** On any job list, type a postcode, street or MRT station in **Near**, set **within N km** and press Go. Sort by **Nearest first**.

**Target a job title that has many names.** Targets tab → type e.g. "Forward Deployed Engineer" → **✦ Generate posting** → **Search jobs like this**. Sort any list by **Most like: <title>**.

**Rank what the resume should show first.** Details tab → drag the ⠿ handle (or focus it and use Up/Down). Tick **Only if very relevant** for entries that should only appear on close matches.

**Add new experience without losing edits.** Details → **Update your details** from a newer resume, your portfolio page or pasted text. Nothing existing is reworded; **Undo** reverts.

**Back up or move to a new laptop.** Settings → Data → **Export backup**; on the new laptop, **Import backup**. Your SIT password is not in the backup (it is encrypted per machine); enter it again. The backup does contain your saved AI API keys, so store the file somewhere private.

**Use it from a phone.** Settings → **Phone and tablet access** shows an address such as `http://<laptop address>:4242`. Open it on a phone on the same home Wi-Fi.

**Keep jobs fresh automatically.** Settings → **Nightly scrape** → tick **Scrape every night at** and pick a time. Leave AutoResume open (minimised is fine).

**Tailor for several postings at once.** Find jobs → paste several job links at once → each is saved → **✦ Tailor resumes for these N**.

**Export jobs to a spreadsheet.** Any job list → **Export** saves what the filters show as CSV.

## Every screen

- **Scrape ReadyTalent (Find jobs tab):** press **Scrape ReadyTalent**. It signs in and saves every job with title, company, pay, skills needed and description. Filter by type, programme, pay and skills.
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
- **Keyboard:** Tab to a job list, then use the up and down arrows, Home and End to move between jobs. Enter or Space opens the job; Tab again reaches its ✕ button.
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

## Use it from a phone or tablet

Keep AutoResume open on your laptop with the phone or tablet on the same Wi-Fi. Settings → **Phone and tablet access** shows an address like `http://<laptop address>:4242`; open it in the phone's browser and use **Add to Home Screen** (Safari: Share → Add to Home Screen). The layout fits phone screens. Phones and tablets share your details and jobs with the laptop and can generate resumes and cover letters; use **Print / Save PDF** for A4 output. Scraping and searching run on the laptop.

If the page won't load on the phone, Windows Firewall is usually blocking it on your home network: open **Windows Security → Firewall & network protection → Allow an app through firewall**, click **Change settings**, and tick **Private** next to **autoresume**. Also make sure the phone is on the same Wi-Fi (not mobile data or a guest network).

Your data stays on your devices. Only the text you choose to send to your AI provider leaves them.
