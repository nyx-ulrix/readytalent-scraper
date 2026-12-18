/**
 * AutoResume desktop shell.
 * - Serves the built UI + /api on the LAN (port 4242) so a tablet can open it too.
 * - Opens ReadyTalent in an in-memory session (fresh sign-in every launch) and scrapes from it.
 * - Saves jobs.json / state.json in the user data folder.
 */
const { app, BrowserWindow, ipcMain, dialog, shell, safeStorage, session } = require("electron");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const scrapeInPage = require("./scrape.cjs");
const { searchBoards, stopBoards, showBoardWindow, closeBoardWindow, scrapePosting, pageText } = require("./boards.cjs");
const accountAi = require("./accountai.cjs");
const { applyApplications } = require("./applications.cjs");

const PORT = 4242;
const PORTAL = "https://readytalent2.singaporetech.edu.sg/";
const DIST = path.join(__dirname, "..", "dist");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".json": "application/json" };

const file = (n) => path.join(app.getPath("userData"), n);
const readJson = (n, d) => { try { return JSON.parse(fs.readFileSync(file(n), "utf8")); } catch { return d; } };
const writeJson = (n, v) => fs.writeFileSync(file(n), JSON.stringify(v, null, 2));

let mainWin = null;
let rtWin = null;

/** Addresses a phone or tablet on the same Wi-Fi can reach: skips virtual adapters (WSL, Hyper-V, VPNs, VMs) and self-assigned 169.254.x. */
function lanUrls() {
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    if (/vethernet|wsl|hyper-v|virtualbox|vmware|docker|loopback|tailscale|zerotier|vpn|bluetooth/i.test(name)) continue;
    for (const i of list || []) if (i.family === "IPv4" && !i.internal && !i.address.startsWith("169.254.")) out.push(`http://${i.address}:${PORT}`);
  }
  return out;
}

function json(res, body, status = 200) {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

function serve() {
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      const url = new URL(req.url, "http://x");
      if (url.pathname === "/api/jobs") return json(res, readJson("jobs.json", []));
      if (url.pathname === "/api/fx") { fxRates().then((r) => json(res, r)); return; }
      if (url.pathname === "/api/meta") return json(res, readJson("meta.json", { employmentTypes: [], programmes: [] }));
      if (url.pathname === "/api/board-jobs") return json(res, readJson("board-jobs.json", []));
      if (url.pathname === "/api/geocode" && req.method === "POST") {
        let body = "";
        req.on("data", (c) => { body += c; if (body.length > 1e5) req.destroy(); });
        req.on("end", async () => {
          try {
            const { queries = [], region = "" } = JSON.parse(body || "{}");
            json(res, { results: await geocodeMany(queries.slice(0, 25).map(String), String(region)) });
          } catch (e) { json(res, { error: String(e.message || e) }, 400); }
        });
        return;
      }
      if (url.pathname === "/api/posting" && req.method === "POST") {
        let body = "";
        req.on("data", (c) => { body += c; if (body.length > 1e4) req.destroy(); });
        req.on("end", async () => {
          try { json(res, { job: await scrapePosting(JSON.parse(body || "{}").url, skillDictionary()) }); }
          catch (e) { json(res, { error: String(e.message || e) }, 400); }
        });
        return;
      }
      if (url.pathname === "/api/page-text" && req.method === "POST") {
        let body = "";
        req.on("data", (c) => { body += c; if (body.length > 1e4) req.destroy(); });
        req.on("end", async () => {
          try { json(res, { text: await pageText(JSON.parse(body || "{}").url) }); }
          catch (e) { json(res, { error: String(e.message || e) }, 400); }
        });
        return;
      }
      if (url.pathname === "/api/clear-results" && req.method === "POST") {
        // Deletes stored scrape results except the ids sent in `keep` (saved, applied, tailored...), for one source
        // ("readytalent", "linkedin", "indeed"), both boards ("boards") or everything ("all").
        let body = "";
        req.on("data", (c) => { body += c; if (body.length > 2e6) req.destroy(); });
        req.on("end", () => {
          try {
            const { keep = [], scope = "all" } = JSON.parse(body || "{}");
            const ids = new Set(keep.map(String));
            const any = () => true;
            const files = {
              all: [["jobs.json", any], ["board-jobs.json", any]], readytalent: [["jobs.json", any]], boards: [["board-jobs.json", any]],
              linkedin: [["board-jobs.json", (j) => j.source === "linkedin"]], indeed: [["board-jobs.json", (j) => j.source === "indeed"]],
            }[scope];
            if (!files) return json(res, { error: "unknown source" }, 400);
            let removed = 0;
            for (const [name, match] of files) {
              const list = readJson(name, []);
              const kept = list.filter((j) => ids.has(String(j.id)) || !match(j));
              removed += list.length - kept.length;
              writeJson(name, kept);
            }
            json(res, { removed });
          } catch (e) { json(res, { error: String(e.message || e) }, 400); }
        });
        return;
      }
      // Signed-in AI (Gemini CLI / Claude Code on this laptop): run one prompt, or report install / sign-in status.
      if (url.pathname === "/api/ai-account/status") {
        accountAi.status(url.searchParams.get("tool"), url.searchParams.get("test") === "1", url.searchParams.get("model") || "")
          .then((st) => json(res, st)).catch((e) => json(res, { installed: false, note: String(e.message || e) }));
        return;
      }
      if (url.pathname === "/api/ai-account" && req.method === "POST") {
        let body = "";
        req.on("data", (c) => { body += c; if (body.length > 3e7) req.destroy(); });
        req.on("end", async () => {
          try { json(res, { text: await accountAi.ask(JSON.parse(body || "{}")) }); }
          catch (e) { json(res, { error: String(e.message || e) }, 400); }
        });
        return;
      }
      if (url.pathname === "/api/info") return json(res, { lan: lanUrls() });
      if (url.pathname === "/api/state") {
        if (req.method === "GET") return json(res, readJson("state.json", null));
        if (req.method === "PUT") {
          let body = "";
          req.on("data", (c) => { body += c; if (body.length > 5e6) req.destroy(); });
          req.on("end", () => {
            // Every save carries the revision it was based on; a device holding an older copy is refused
            // (409) and has to fetch the latest and re-apply its own change, so it can't overwrite newer data.
            let next;
            try { next = JSON.parse(body); } catch { return json(res, { error: "bad json" }, 400); }
            const cur = readJson("state.json", null);
            const rev = Number(cur && cur._rev) || 0;
            if (cur && cur._rev !== undefined && next._rev !== rev) return json(res, { error: "stale", rev }, 409);
            next._rev = rev + 1;
            writeJson("state.json", next);
            json(res, { ok: true, rev: next._rev });
          });
          return;
        }
      }
      let p = path.normalize(path.join(DIST, url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname)));
      if (!p.startsWith(DIST)) return json(res, { error: "forbidden" }, 403);
      if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) p = path.join(DIST, "index.html");
      res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
      fs.createReadStream(p).pipe(res);
    });
    srv.on("error", reject);
    srv.listen(PORT, "0.0.0.0", resolve);
  });
}

/* ---- Address lookup for the "Near … within N km" filter ----
 * OneMap (Singapore's free map service) first: it answers specific places and postcodes without an account.
 * Broad places ("Geylang") fall back to OpenStreetMap Nominatim, which allows about one request a second and
 * asks for an identifying User-Agent. Every answer, including "not found", is cached in geocache.json. */
const NOMINATIM_UA = "AutoResume/1.x (https://github.com/nyx-ulrix/readytalent-scraper)";
let lastNominatim = 0;
async function oneMap(q) {
  const r = await fetch(`https://www.onemap.gov.sg/api/common/elastic/search?searchVal=${encodeURIComponent(q)}&returnGeom=Y&getAddrDetails=N&pageNum=1`);
  const d = r.ok ? await r.json() : {};
  const hit = (d.results || [])[0];
  return hit ? { lat: Number(hit.LATITUDE), lon: Number(hit.LONGITUDE), label: hit.SEARCHVAL } : null;
}
async function nominatim(q) {
  const wait = lastNominatim + 1100 - Date.now();
  if (wait > 0) await sleep(wait);
  lastNominatim = Date.now();
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, { headers: { "User-Agent": NOMINATIM_UA } });
  const d = r.ok ? await r.json() : [];
  return d[0] ? { lat: Number(d[0].lat), lon: Number(d[0].lon), label: d[0].display_name } : null;
}
async function geocodeMany(queries, region) {
  const cache = readJson("geocache.json", {});
  const out = {};
  let changed = false;
  for (const q of [...new Set(queries.map((x) => x.trim()).filter(Boolean))]) {
    const key = `${q.toLowerCase()}|${region.toLowerCase()}`;
    if (!(key in cache)) {
      let hit = null;
      try {
        hit = await oneMap(q);
        const withRegion = region && !q.toLowerCase().includes(region.toLowerCase()) ? `${q}, ${region}` : q;
        if (!hit) hit = await nominatim(withRegion);
        if (!hit && withRegion !== q) hit = await nominatim(q);
      } catch { continue; } // network trouble: don't cache, try again next time
      cache[key] = hit;
      changed = true;
      await sleep(250); // be gentle with OneMap
    }
    out[q] = cache[key];
  }
  if (changed) writeJson("geocache.json", cache);
  return out;
}

/* ---- ReadyTalent sign-in credentials: encrypted with the Windows user account (DPAPI) / macOS Keychain, never sent to the LAN ---- */
const CREDS = () => file("creds.bin");
function readCreds() {
  try { return JSON.parse(safeStorage.decryptString(fs.readFileSync(CREDS()))); } catch { return null; }
}
/* SIT turned the saved password down: no more automatic sign-ins with it (repeated failures can lock the
 * SIT account) until a new one is saved. Shown in Settings. */
const loginRejected = () => readJson("rt-login.json", null)?.rejected || "";
const setLoginRejected = (msg) => writeJson("rt-login.json", { rejected: msg || "", at: new Date().toISOString() });
ipcMain.handle("creds:set", (_e, { user, pass }) => {
  if (loginRejected()) setLoginRejected("");
  if (!user || !pass) { try { fs.unlinkSync(CREDS()); } catch { /* none */ } return { user: "" }; }
  if (!safeStorage.isEncryptionAvailable()) throw new Error("Windows credential encryption is unavailable on this machine.");
  fs.writeFileSync(CREDS(), safeStorage.encryptString(JSON.stringify({ user, pass })));
  return { user };
});
ipcMain.handle("creds:get", () => ({ user: readCreds()?.user || "", rejected: loginRejected() }));

/* ---- Exchange rates for pay in other currencies: SGD per unit, from open.er-api.com (free, no key),
 * fetched at most every 12 hours and cached in fx.json, so a failed fetch falls back to the last rates. ---- */
let fxFetching = null;
async function fxRates() {
  const cached = readJson("fx.json", null);
  if (cached && Date.now() - Date.parse(cached.at) < 12 * 3600 * 1000) return cached;
  fxFetching ||= (async () => {
    try {
      const r = await fetch("https://open.er-api.com/v6/latest/SGD", { signal: AbortSignal.timeout(10000) });
      const d = await r.json();
      if (d.result !== "success" || !d.rates) throw new Error(d["error-type"] || `HTTP ${r.status}`);
      const rates = Object.fromEntries(Object.entries(d.rates).filter(([, v]) => v > 0).map(([k, v]) => [k, 1 / v]));
      const fresh = { at: new Date().toISOString(), updated: d.time_last_update_utc || "", rates };
      writeJson("fx.json", fresh);
      return fresh;
    } catch (e) {
      console.error(`Exchange rates: ${e.message || e}`);
      return cached || { at: "", updated: "", rates: {} };
    } finally { fxFetching = null; }
  })();
  return fxFetching;
}

/* ---- Nightly scrape: ReadyTalent is scraped once a day at the chosen Singapore time while AutoResume is open.
 * Off until you turn it on in Settings. Checked every minute; a run missed by up to 30 minutes still happens. ---- */
const AUTO_TZ = "Asia/Singapore";
const AUTO_DEFAULT = { enabled: false, time: "23:59" };
const getAutoScrape = () => ({ ...AUTO_DEFAULT, ...readJson("autoscrape.json", {}) });
function setAutoScrape({ enabled, time } = {}) {
  const cur = getAutoScrape();
  const next = { ...cur, enabled: enabled === undefined ? cur.enabled : Boolean(enabled), time: /^([01]\d|2[0-3]):[0-5]\d$/.test(time || "") ? time : cur.time };
  writeJson("autoscrape.json", next);
  return next;
}
ipcMain.handle("autoscrape:get", () => getAutoScrape());
ipcMain.handle("autoscrape:set", (_e, v) => setAutoScrape(v));
/** Minutes since midnight, in Singapore. */
function sgMinutes(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: AUTO_TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value]));
  return Number(p.hour) * 60 + Number(p.minute);
}
function autoScrapeTick() {
  const a = getAutoScrape();
  if (!a.enabled || rtBusy || !readCreds() || loginRejected()) return;
  const [h, m] = a.time.split(":").map(Number);
  const late = (sgMinutes() - (h * 60 + m) + 1440) % 1440; // past midnight counts: 23:59 is still due at 00:10
  if (late >= 30 || (a.lastAt && Date.now() - Date.parse(a.lastAt) < 2 * 3600 * 1000)) return;
  writeJson("autoscrape.json", { ...a, lastAt: new Date().toISOString(), lastResult: "running" });
  scrapeReadyTalent(() => {}).then(
    (r) => `${r.added || 0} new, ${r.total || 0} in all`,
    (e) => `failed: ${String(e?.message || e)}`,
  ).then((lastResult) => writeJson("autoscrape.json", { ...getAutoScrape(), lastResult }));
}
setInterval(autoScrapeTick, 60 * 1000).unref();

function portalWindow(show) {
  if (rtWin && !rtWin.isDestroyed()) { if (show) rtWin.show(); return rtWin; }
  rtWin = new BrowserWindow({
    width: 1100, height: 820, show, title: "ReadyTalent",
    // No "persist:" prefix => in-memory cookies => fresh sign-in every launch.
    webPreferences: { partition: "readytalent", contextIsolation: true, nodeIntegration: false },
  });
  rtWin.loadURL(PORTAL);
  rtWin.on("closed", () => { rtWin = null; });
  // A crashed or frozen portal page never answers the scripts sent to it: end the run so it can start again.
  rtWin.webContents.on("render-process-gone", (_e, d) => rtDead(`the ReadyTalent page crashed (${d.reason})`));
  rtWin.webContents.on("unresponsive", () => rtDead("the ReadyTalent page froze"));
  return rtWin;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** `p`, or an error after `ms`: a page that is navigating or hung may never answer a script or finish loading. */
function withTimeout(p, ms, what) {
  let t;
  return Promise.race([p, new Promise((_, reject) => { t = setTimeout(() => reject(new Error(`Timed out waiting for ${what}`)), ms); })]).finally(() => clearTimeout(t));
}
/** A short script in the portal page, given at most 20 s. */
const js = (wc, code) => withTimeout(wc.executeJavaScript(code, true), 20000, "the ReadyTalent page to answer");
/** Poll `fn` (may throw while the page is navigating) until truthy. */
async function waitUntil(fn, timeoutMs, what) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try { const v = await fn(); if (v) return v; } catch (e) { if (e?.rejected) throw e; /* else navigating or slow */ }
    await sleep(500);
  }
  throw new Error(`Timed out waiting for ${what}`);
}
/** Run a script in the page and get its real error back: Electron replaces a thrown one with "Script failed to execute". */
async function inPage(wc, body, step) {
  const out = await js(wc, `(async () => { ${body} })().then((v) => ({ v }), (e) => ({ e: String((e && e.message) || e) }))`);
  if (out && "e" in out) throw new Error(`${step}: ${out.e}`);
  return out && out.v;
}

async function isSignedIn() {
  if (!rtWin || rtWin.isDestroyed()) return false;
  const wc = rtWin.webContents;
  if (!wc.getURL().startsWith(PORTAL)) return false;
  return js(wc, "!!sessionStorage.getItem('StudentId')").catch(() => false);
}

/** Drive the portal's own "Staff / Student / Alumni" button and the SIT ADFS form with the saved credentials. */
async function autoLogin(creds) {
  const win = portalWindow(false);
  const wc = win.webContents;
  let loadError = "";
  const onFail = (_e, code, desc, url, main) => { if (main && code !== -3) loadError = `${desc} (${code}) loading ${url}`; }; // -3 = aborted by a redirect
  wc.on("did-fail-load", onFail);
  await withTimeout(wc.loadURL(PORTAL), 60000, "ReadyTalent to load").catch((e) => { if (/Timed out/.test(e.message)) throw e; /* a redirect aborts the first load */ });
  if (await isSignedIn()) { wc.off("did-fail-load", onFail); return; } // SIT's single sign-on cookie was still good
  // Still signed in to SIT, ReadyTalent forwards to the student dashboard after a moment instead of showing its sign-in button.
  const onDashboard = () => /\/RT-Student-Dashboard/i.test(wc.getURL());
  await waitUntil(async () => onDashboard() || (await isSignedIn()) || js(wc, "typeof checkAuth === 'function' || !!document.querySelector(\"button[title*='ADFS']\") || location.host.includes('fs.singaporetech.edu.sg')"), 30000, "the ReadyTalent sign-in button")
    .catch((e) => { throw new Error(loadError ? `ReadyTalent didn't load: ${loadError}` : e.message); })
    .finally(() => wc.off("did-fail-load", onFail));
  if (onDashboard() || (await isSignedIn())) return;
  if (!wc.getURL().includes("fs.singaporetech.edu.sg")) {
    await inPage(wc, "if (typeof checkAuth === 'function') return void checkAuth(); const b = document.querySelector(\"button[title*='ADFS']\"); if (!b) throw new Error('no Staff / Student / Alumni button on ' + location.href); b.click();", "Pressing ReadyTalent's sign-in button");
  }
  await waitUntil(() => onDashboard() || (wc.getURL().includes("fs.singaporetech.edu.sg") && js(wc, "!!(document.getElementById('passwordInput') || document.querySelector('input[name=Password]'))")), 30000, "the SIT sign-in page");
  if (onDashboard()) return;
  await inPage(wc, `const u = ${JSON.stringify(creds.user)}, p = ${JSON.stringify(creds.pass)};
    const q = (id, name) => document.getElementById(id) || document.querySelector('input[name=' + name + ']');
    const a = q('userNameInput', 'UserName'), b = q('passwordInput', 'Password');
    if (!a || !b) throw new Error('the SIT sign-in form has no username or password box');
    a.value = u; b.value = p;
    for (const el of [a, b]) el.dispatchEvent(new Event('input', { bubbles: true }));
    const go = document.getElementById('submitButton') || (b.form && b.form.querySelector('[type=submit]'));
    if (!go) throw new Error('the SIT sign-in form has no Sign in button');
    go.click();`, "Filling in the SIT sign-in form");
  await waitUntil(async () => {
    if (await isSignedIn()) return true;
    if (wc.getURL().includes("fs.singaporetech.edu.sg")) {
      const err = await js(wc, "(document.getElementById('errorText') || {}).textContent || ''");
      if (err.trim()) throw Object.assign(new Error("SIT sign-in failed: " + err.trim()), { rejected: true });
    }
    return false;
  }, 60000, "ReadyTalent to finish signing in").catch((err) => {
    if (err.rejected) {
      win.destroy();
      setLoginRejected(err.message.replace(/^SIT sign-in failed: /, ""));
      throw new Error(`SIT rejected the password saved for ${creds.user}. Save the right one in Settings and scrape again.`);
    }
    win.show(); // MFA prompt or unexpected page: let the user finish by hand
    throw new Error(`${err.message}. The ReadyTalent window is open - finish signing in there, then click Scrape again.`);
  });
}

ipcMain.handle("rt:open", () => { portalWindow(true); });
ipcMain.handle("rt:scrape", (e) => scrapeReadyTalent((p) => e.sender.send("rt:progress", p)));

/** Sign in if needed and fetch new ReadyTalent jobs. `say` gets { i, n, msg? } progress. */
let rtBusy = false;
const RT_STALL_MS = 5 * 60 * 1000; // no progress for this long => the run is stuck
const RT_TRIES = 3;
// Failures worth a fresh start (a stuck, slow or crashed page); a wrong password or missing sign-in is not.
const RT_RETRY = /stopped responding|Timed out|didn't answer|crashed|froze|ERR_|Script failed/i;
let rtDead = () => {}; // set while a run is watched: ends it at once
async function scrapeReadyTalent(say) {
  if (rtBusy) throw new Error("A ReadyTalent scrape is already running.");
  rtBusy = true;
  try {
    for (let attempt = 1; ; attempt++) {
      try { return await watched(scrapeOnce, say); } catch (e) {
        dropHiddenPortal(); // the next try (and the next scrape) starts from a fresh page
        if (attempt >= RT_TRIES || !RT_RETRY.test(String(e?.message || e))) throw e;
        say({ i: 0, n: 0, msg: `ReadyTalent got stuck (${e?.message || e}); starting again, try ${attempt + 1} of ${RT_TRIES}…` });
        await session.fromPartition("readytalent").clearStorageData().catch(() => {}); // start signed out, with no half-finished sign-in
        await sleep(5000);
      }
    }
  } finally { rtBusy = false; rtDead = () => {}; }
}
/** Run `run(report)`, ending it with an error when it reports nothing for RT_STALL_MS or the page crashes or freezes. */
function watched(run, report) {
  return new Promise((resolve, reject) => {
    let last = Date.now(), over = false;
    const end = (fn, v) => { if (over) return; over = true; clearInterval(timer); rtDead = () => {}; fn(v); };
    const timer = setInterval(() => {
      if (Date.now() - last > RT_STALL_MS) end(reject, new Error(`ReadyTalent stopped responding for ${RT_STALL_MS / 60000} minutes`));
    }, 5000);
    rtDead = (why) => end(reject, new Error(why));
    run((p) => { last = Date.now(); if (!over) report(p); }).then((v) => end(resolve, v), (e) => end(reject, e));
  });
}
/** Close the hidden portal page (never a window someone has opened to use). */
function dropHiddenPortal() {
  if (rtWin && !rtWin.isDestroyed() && !rtWin.isVisible()) rtWin.destroy();
}
async function scrapeOnce(say) {
  if (!(await isSignedIn())) {
    const creds = readCreds();
    if (!creds) {
      portalWindow(true);
      throw new Error("Save your ReadyTalent sign-in in Settings for automatic sign-in, or sign in in the window that opened and click Scrape again.");
    }
    if (loginRejected()) throw new Error(`SIT rejected the password saved for ${creds.user}. Save the right one in Settings and scrape again.`);
    say({ i: 0, n: 0, msg: `Signing in to ReadyTalent as ${creds.user}…` });
    await autoLogin(creds);
  }
  const wc = rtWin.webContents;
  // Right after signing in the portal is often still redirecting to its dashboard; a script started mid-navigation fails.
  say({ i: 0, n: 0, msg: "Waiting for ReadyTalent to finish loading…" });
  await waitUntil(async () => !wc.isLoading() && wc.getURL().startsWith(PORTAL) &&
    js(wc, "!!((document.getElementById('amazonUrlSetting') || {}).value || (typeof amazonUrl === 'string' && amazonUrl)) && !!sessionStorage.getItem('StudentId')"), 45000, "the ReadyTalent dashboard to load")
    .catch(() => { /* the page script below says what's missing */ });
  const jobs = readJson("jobs.json", []);
  const onMsg = (ev, ...rest) => {
    const text = ev && typeof ev.message === "string" ? ev.message : String(rest[1] ?? "");
    if (!text.startsWith("AP_PROGRESS")) return;
    const [, i, n] = text.split(" ");
    say({ i: Number(i), n: Number(n) });
  };
  wc.on("console-message", onMsg);
  say({ i: 0, n: 0, msg: "Reading ReadyTalent's job list…" });
  try {
    // Electron replaces an error thrown in the page with "Script failed to execute", so the page returns its message instead.
    const out = await wc.executeJavaScript(`(${scrapeInPage.toString()})(${JSON.stringify(jobs.map((j) => j.id))})
      .then((ok) => ({ ok }), (e) => ({ error: String((e && e.message) || e) }))`, true);
    if (out.error) throw new Error(/fetch|timed? ?out|abort/i.test(out.error) ? `ReadyTalent's job service didn't answer (${out.error}). Try again in a few minutes.` : out.error);
    const r = out.ok;
    const active = new Set(r.activeIds);
    const merged = [...r.jobs, ...jobs].map((j) => ({ ...j, expired: !active.has(j.id) }));
    // A job you applied to that is no longer listed still gets a row, so the Applied tab can show it.
    const have = new Set(merged.map((j) => j.id));
    for (const a of r.applications || []) {
      if (have.has(a.jobId)) continue;
      have.add(a.jobId);
      merged.push({ id: a.jobId, title: a.title || "ReadyTalent job", company: a.company, type: a.type, salary: "", location: "", skills: [], description: "", requirements: "",
        deadline: "", posted: "", vacancies: "", website: "", companyProfile: "", active: false, expired: true, scrapedAt: new Date().toISOString() });
    }
    writeJson("jobs.json", merged);
    if (r.meta.employmentTypes.length || r.meta.programmes.length) writeJson("meta.json", r.meta);
    return { added: r.jobs.length, total: merged.length, applications: (r.applications || []).length, ...syncApplications(r.applications || []) };
  } finally {
    wc.off("console-message", onMsg);
    // Don't leave a signed-in portal page running hidden: when its session expires it asks you to log in again.
    // With a saved sign-in the next scrape signs in by itself; a window you're using yourself is left open.
    if (readCreds() && rtWin && !rtWin.isDestroyed() && !rtWin.isVisible()) rtWin.destroy();
  }
}

/** Applied / rejected marks from your ReadyTalent applications, written with a new revision. */
function syncApplications(apps) {
  const { state, markedApplied, markedRejected } = applyApplications(readJson("state.json", null), apps);
  if (state) writeJson("state.json", state);
  return { markedApplied, markedRejected };
}

/** Skill names to look for in board / pasted postings: ReadyTalent skill names + the user's own skills. */
function skillDictionary() {
  const dict = new Set();
  for (const j of readJson("jobs.json", [])) for (const s of j.skills || []) if (s.length >= 2 && s.length <= 40) dict.add(s.trim());
  for (const s of readJson("state.json", {})?.profile?.skills || []) if (s && s.length <= 40) dict.add(s.trim());
  return [...dict];
}

/* ---- LinkedIn / Indeed: runs only when the user presses Search ---- */
const pick = (v, allowed) => (Array.isArray(v) ? v.filter((x) => allowed.includes(x)) : []);
let boardsBusy = false;
ipcMain.handle("boards:search", async (e, opts) => {
  if (boardsBusy) throw new Error("A search is already running.");
  const terms = [...new Set((opts?.terms || []).map((t) => String(t).trim()).filter(Boolean))].slice(0, 30);
  if (!terms.length) throw new Error("Tick at least one search term.");
  if (!opts.linkedin && !opts.indeed) throw new Error("Pick LinkedIn and/or Indeed.");
  boardsBusy = true;
  try {
    const stored = readJson("board-jobs.json", []);
    const known = new Map(stored.map((j) => [j.id, j]));
    const dict = skillDictionary();
    const say = (msg, p) => e.sender.send("boards:progress", { msg, ...(p || {}) });
    const clean = {
      terms, location: String(opts.location || "Singapore").trim() || "Singapore", linkedin: !!opts.linkedin, indeed: !!opts.indeed,
      perTerm: Math.min(50, Math.max(5, Number(opts.perTerm) || 10)), days: [1, 3, 7, 14, 30].includes(Number(opts.days)) ? Number(opts.days) : 14,
      jobTypes: pick(opts.jobTypes, ["fulltime", "parttime", "contract", "temporary", "internship"]),
      workplace: pick(opts.workplace, ["onsite", "remote", "hybrid"]),
      levels: pick(opts.levels, ["internship", "entry", "associate", "mid", "director", "executive"]),
      companyInclude: String(opts.companyInclude || "").slice(0, 500), companyExclude: String(opts.companyExclude || "").slice(0, 500),
    };
    const { jobs, errors } = await searchBoards(clean, known, dict, say);
    let added = 0;
    for (const [id, j] of jobs) { if (!known.has(id)) added++; known.set(id, j); }
    const merged = [...known.values()].sort((a, b) => String(b.lastSeen || "").localeCompare(String(a.lastSeen || "")));
    writeJson("board-jobs.json", merged);
    return { found: jobs.size, added, total: merged.length, errors, ids: [...jobs.keys()] };
  } finally { boardsBusy = false; }
});
ipcMain.handle("boards:stop", () => { stopBoards(); });
ipcMain.handle("account:tool", (_e, { tool, action }) => accountAi.openTerminal(tool, action));
ipcMain.handle("boards:window", () => { showBoardWindow(); });
ipcMain.handle("boards:remove", (_e, ids) => {
  const keep = ids === "all" ? [] : readJson("board-jobs.json", []).filter((j) => !(ids || []).includes(j.id));
  writeJson("board-jobs.json", keep);
  return keep.length;
});

ipcMain.handle("pdf:save", async (e, name) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const { filePath } = await dialog.showSaveDialog(win, { defaultPath: `${name || "resume"}.pdf`, filters: [{ name: "PDF", extensions: ["pdf"] }] });
  if (!filePath) return false;
  const pdf = await e.sender.printToPDF({ pageSize: "A4", printBackground: true, margins: { marginType: "none" } });
  fs.writeFileSync(filePath, pdf);
  shell.showItemInFolder(filePath);
  return true;
});

function createMainWindow() {
  mainWin = new BrowserWindow({
    width: 1240, height: 840, minWidth: 800, title: "AutoResume", backgroundColor: "#ffffff",
    webPreferences: { preload: path.join(__dirname, "preload.cjs"), contextIsolation: true, nodeIntegration: false },
  });
  mainWin.setMenuBarVisibility(false); // Windows/Linux; macOS keeps its app menu (needed for Cmd+C / Cmd+V)
  mainWin.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: "deny" }; });
  mainWin.on("closed", () => {
    mainWin = null;
    // The hidden ReadyTalent and job-board windows would otherwise keep the app running unseen (Windows only quits
    // when every window is closed), with a portal session that later asks you to log in again.
    if (rtWin && !rtWin.isDestroyed()) rtWin.destroy();
    closeBoardWindow();
    if (process.platform !== "darwin") app.quit(); // macOS convention: the app (and the tablet server) keeps running
  });
  return mainWin.loadURL(`http://127.0.0.1:${PORT}/`);
}

/** Websites loaded in the hidden windows may not show notifications or ask for permissions; the app never notifies. */
function lockPermissions() {
  for (const part of ["readytalent", "jobboards"]) {
    const s = session.fromPartition(part);
    s.setPermissionRequestHandler((_wc, _permission, done) => done(false));
    s.setPermissionCheckHandler(() => false);
  }
  session.defaultSession.setPermissionRequestHandler((_wc, permission, done) => done(permission !== "notifications"));
}

async function boot() {
  lockPermissions();
  try { await serve(); } catch (err) {
    dialog.showErrorBox("AutoResume", `Port ${PORT} is busy: ${err.message}`);
    app.quit();
    return;
  }
  await createMainWindow();
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { if (mainWin) { if (mainWin.isMinimized()) mainWin.restore(); mainWin.focus(); } });
  app.whenReady().then(boot);
  // macOS convention: closing the window keeps the app (and the tablet server) running; the dock icon reopens it.
  app.on("activate", () => { if (app.isReady() && !mainWin) void createMainWindow(); });
  app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
}
