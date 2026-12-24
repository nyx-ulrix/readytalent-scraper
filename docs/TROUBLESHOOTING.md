# Troubleshooting and FAQ

## Install and start

**Windows says "Windows protected your PC".** The installer isn't signed by a paid publisher. Click **More info → Run anyway**.

**macOS says the app "is damaged" or can't be opened.** It isn't notarised. Use System Settings → Privacy & Security → **Open Anyway**, or run `xattr -dr com.apple.quarantine /Applications/AutoResume.app`.

**"Port 4242 is busy" appears and the app closes.** Another program is using the port AutoResume needs. Close that program and open AutoResume again. Opening AutoResume twice is fine: the second copy only brings the first window forward.

**`pnpm test` fails with "Electron failed to install correctly".** Electron's binary didn't unpack (seen with very new Node versions). Delete `node_modules` and run `pnpm install` again; if it still fails, unpack the cached zip from `%LOCALAPPDATA%\electron\Cache` into `node_modules/.pnpm/electron@*/node_modules/electron/dist` and write `electron.exe` (Mac: `Electron.app/Contents/MacOS/Electron`) into `path.txt` beside it.

## Scraping

**ReadyTalent asks me to sign in every time.** By design: the portal window uses an in-memory session. Your saved SIT login fills it in. If sign-in needs MFA or the password changed, the window appears so you can finish; press Scrape again afterwards.

**Settings says SIT rejected the saved password.** The last sign-in failed with that password, so AutoResume stopped using it to avoid locking your SIT account. Save the right password in Settings → ReadyTalent sign-in; that clears the warning.

**The nightly scrape didn't run.** It runs only while AutoResume is open (on Windows closing the window quits it), needs a saved sign-in, and catches up if the app opens within 30 minutes of the set time.

**Pay in another currency shows no S$ figure.** Today's exchange rates couldn't be fetched (offline). The last rates fetched are reused when there are any; otherwise pay is compared as written.

**Indeed shows only short summaries.** Indeed keeps full descriptions behind a human check, and AutoResume doesn't work around it. Open the job link or paste its text.

**A pasted link gives nothing.** The site is behind a bot check or doesn't publish job data. Copy the posting's text and use **✦ Add with AI** or **Add without AI**.

**Distance filter hides jobs.** Jobs listed only as "Singapore" or "Remote" have no address to measure, so they are hidden while a distance is set. Set the distance to 0 to show them again.

## AI

**A box asks for an API key.** The chosen provider has no key yet. Paste your own key there and the action carries on; change or clear it later in Settings → AI. Cancel and you see "Add your … API key to use this." AutoResume never ships or falls back to a key of its own.

**Quota or 429 errors.** Free Gemini keys have daily limits; the default Gemini model falls back to another model on quota errors. Wait, pick a different model, or use another provider.

**A tailored resume dropped a skill or bullet.** The fact-check removes anything not in your resume or "More about you". Add the fact there (or click the keyword once on the job's ATS list) and re-tailor.

**Does it cost money?** Only on paid keys, per token. Every ✦ action asks first and names the provider and model.

## Phone and tablet

**The page won't load on the phone.** Windows Firewall blocks it: Windows Security → Firewall & network protection → Allow an app through firewall → tick **Private** for autoresume. The phone must be on the same Wi-Fi, not mobile data or a guest network.

**Should I allow it on public networks?** No. The phone page has no password: anyone on the same network who knows the address can open it and see your details and saved API keys. Only allow **Private** (your home network), which is the default.

## Data

**Where is my data?** `%APPDATA%\autoresume` on Windows, the AutoResume folder under `~/Library/Application Support/` on a Mac: `state.json` (details, settings, keys, resumes), `jobs.json`, `board-jobs.json`, `geocache.json`, `meta.json`, and `creds.bin` (SIT login, encrypted).

**How do I reset everything?** Quit AutoResume and delete that folder.
