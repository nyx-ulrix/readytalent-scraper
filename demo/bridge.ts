import type { Job, Profile, State } from "../src/types";
import { answerLetter, answerResume, answerRoles, answerTerms, boardJobs, places, readyTalentJobs, samples, seedState } from "./data";

/**
 * Stands in for the desktop app: the same HTTP API (electron/main.cjs) and `window.desktop` bridge
 * (electron/preload.cjs), answered in the browser from sample data. Nothing here touches the network.
 */
const KEY = "autoresume"; // where src/store.ts caches the state
const no = (what: string, instead = "") => `${what} isn't available in the demo.${instead && ` ${instead}`}`;

let say: (msg: string) => void = () => undefined;
export const onSay = (f: typeof say) => { say = f; };

let state: State | null = null;
function current(): State {
  try { state = JSON.parse(localStorage.getItem(KEY) || "null") || state; } catch { /* storage blocked: keep it in memory */ }
  return (state ||= seedState());
}

/** Prepared answers to the app's own prompts (src/ai.ts); null when there is none. */
function answer(prompt: string, me: Profile): string | null {
  if (prompt.startsWith("Fact-check this")) return prompt.slice(prompt.lastIndexOf("\nDraft:\n") + 8);
  if (prompt.startsWith("Suggest 10 job roles")) return JSON.stringify({ roles: answerRoles });
  if (prompt.startsWith("Write 12 job-board search queries")) return JSON.stringify({ terms: answerTerms });
  const sample = samples.find((s) => prompt.includes(`Job: {"title":${JSON.stringify(s.job.title)},"company":${JSON.stringify(s.job.company)}`));
  if (!sample) return null;
  if (prompt.startsWith("List 20-30 ATS keywords")) return JSON.stringify({ keywords: sample.prepared.keywords });
  if (prompt.startsWith("Curate this candidate's resume")) return JSON.stringify(answerResume(sample));
  if (prompt.startsWith("Write a cover letter")) return answerLetter(sample, me);
  return null;
}

let rt = readyTalentJobs, boards = boardJobs;
function clear({ keep, scope }: { keep: string[]; scope: string }) {
  const before = rt.length + boards.length;
  const stays = (j: Job) => keep.includes(j.id) || !(scope === "all" || scope === (j.source || "readytalent") || (scope === "boards" && j.source));
  rt = rt.filter(stays); boards = boards.filter(stays);
  return { removed: before - rt.length - boards.length };
}

export const demoFetch: typeof fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : String(input), "http://demo.invalid");
  const body = init?.body ? JSON.parse(String(init.body)) : {};
  const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
  switch (url.host === "demo.invalid" ? url.pathname : "") {
    case "/api/state":
      if (init?.method !== "PUT") return reply(current());
      state = { ...body, _rev: (Number(body._rev) || 0) + 1 };
      return reply({ rev: state!._rev });
    case "/api/jobs": return reply(rt);
    case "/api/board-jobs": return reply(boards);
    case "/api/meta": return reply({ employmentTypes: [], programmes: [] }); // the app falls back to its own lists
    case "/api/fx": return reply({ rates: { USD: 1.3 } }); // fixed example rate
    case "/api/info": return reply({ lan: ["Not available in the demo"] });
    case "/api/clear-results": return reply(clear(body));
    case "/api/geocode": {
      const find = (q: string) => places[q.trim().toLowerCase().replace(/ mrt( station)?$/, "")] || null;
      if (body.queries.length === 1 && !find(body.queries[0])) say(`The demo knows only a few places: ${Object.keys(places).join(", ")}.`);
      return reply({ results: Object.fromEntries(body.queries.map((q: string) => [q.trim(), find(q)])) });
    }
    case "/api/ai-account/status": return reply({ installed: false, note: "In the demo, sample jobs get prepared example text and no AI is called." });
    case "/api/ai-account": {
      const text = answer(body.prompt, current().profile);
      if (text === null) return reply({ error: no("AI", "Only the sample jobs have prepared examples.") }, 400);
      await new Promise((r) => setTimeout(r, 500)); // long enough to see the progress state
      if (!body.prompt.startsWith("Fact-check")) say("This is an example prepared in advance. No AI was called.");
      return reply({ text });
    }
    case "/api/posting": return reply({ error: no("Reading links", "Paste the posting's text and use Add without AI.") }, 400);
    case "/api/page-text": return reply({ error: no("Reading links") }, 400);
    default: return reply({ error: no("This") }, 503);
  }
};

const refuse = (what: string) => async () => { throw new Error(no(what)); };
const tell = (what: string) => async () => say(no(what));
export const demoDesktop: NonNullable<Window["desktop"]> = {
  openPortal: tell("Opening ReadyTalent"),
  scrape: refuse("Collecting jobs from ReadyTalent"),
  searchBoards: refuse("Searching LinkedIn and Indeed"),
  stopBoards: async () => undefined,
  showBoardWindow: tell("The Indeed window"),
  removeBoardJobs: async () => 0,
  accountTool: tell("Installing or signing in to an AI tool"),
  setCreds: refuse("Signing in"),
  getCreds: async () => ({ user: "" }),
  getAutoScrape: async () => ({ enabled: false, time: "02:00" }),
  setAutoScrape: refuse("The nightly scrape"),
  onProgress: () => () => undefined,
  onBoardsProgress: () => () => undefined,
  /** The app hides everything but the document while this runs; the page title becomes the file name. */
  savePdf: (name) => new Promise((resolve) => {
    const title = document.title;
    say("Choose “Save as PDF” in the print window to keep a copy.");
    document.title = name;
    window.addEventListener("afterprint", () => { document.title = title; resolve(true); }, { once: true });
    window.print();
  }),
};
