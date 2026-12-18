import { useEffect, useMemo, useState } from "react";
import { fetchBoardJobs, fetchJobs, useAppState } from "./store";
import { type Job } from "./types";
import { DeleteDialog, KeyDialog } from "./ui/common";
import { KEY_OF, keyOf } from "./appShared";
import { Jobs } from "./pages/Jobs";
import { FindPage } from "./pages/FindJobs";
import { TargetsPage } from "./pages/Targets";
import { ResumeTab } from "./pages/ResumeTab";
import { Settings } from "./pages/Settings";

type Tab = "jobs" | "find" | "targets" | "saved" | "applied" | "resume" | "details" | "settings";

const TAB_LABEL: Record<Tab, string> = { jobs: "Jobs", find: "Find jobs", targets: "Targets", saved: "Saved", applied: "Applied", resume: "Resume", details: "Details", settings: "Settings" };

export default function App() {
  const [state, update, ready, saveIssue] = useAppState();
  const [tab, setTab] = useState<Tab>("jobs");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [boardJobs, setBoardJobs] = useState<Job[]>([]);
  const [sel, setSelMap] = useState<Partial<Record<Tab, Job | null>>>({});
  const [doc, setDoc] = useState<{ kind: "resume" | "letter"; jobId: string }>({ kind: "resume", jobId: "" });
  const reloadJobs = () => { fetchJobs().then(setJobs); fetchBoardJobs().then(setBoardJobs); };
  useEffect(reloadJobs, []);
  // Every job once (target copies keep their details even after search results are cleared).
  const allJobs = useMemo(() => [...new Map([...(state.targets || []).flatMap((t) => t.jobs || []), ...boardJobs, ...(state.pasted || []), ...jobs].map((j) => [j.id, j])).values()], [jobs, boardJobs, state.pasted, state.targets]);
  const targetJobs = (state.targets || []).reduce((n, t) => n + (t.jobs || []).length, 0);
  if (!ready) return null;
  const open = (kind: "resume" | "letter", jobId: string) => { setDoc({ kind, jobId }); setTab("resume"); };
  const selFor = (t: Tab) => ({ sel: sel[t] || null, setSel: (j: Job | null) => setSelMap((m) => ({ ...m, [t]: j })) });
  const common = { state, update, open };
  const savedJobs = allJobs.filter((j) => state.saved.includes(j.id));
  const appliedJobs = allJobs.filter((j) => state.applied?.[j.id]);
  return (
    <div className="layout">
      <DeleteDialog />
      <KeyDialog saved={(p) => keyOf(state, p)} save={(p, key) => update({ [KEY_OF[p]!]: key })} />
      <nav className="tabs app-chrome">
        <span className="brand">AutoResume</span>
        {(Object.keys(TAB_LABEL) as Tab[]).map((t) => (
          <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>
            {TAB_LABEL[t]}{t === "targets" && targetJobs ? ` (${targetJobs})` : ""}{t === "saved" && savedJobs.length ? ` (${savedJobs.length})` : ""}{t === "applied" && appliedJobs.length ? ` (${appliedJobs.length})` : ""}
          </button>
        ))}
      </nav>
      {saveIssue && <div className="status err app-chrome" role="alert" style={{ padding: "6px 16px" }}>Your latest changes aren't saved: {saveIssue}. Retrying every few seconds; keep this page open.</div>}
      <main>
        {tab === "jobs" && <Jobs mode="all" jobs={allJobs} onCleared={reloadJobs} {...common} {...selFor("jobs")} />}
        {tab === "find" && <FindPage jobs={jobs} setJobs={setJobs} boardJobs={boardJobs} setBoardJobs={setBoardJobs} state={state} update={update}
          onView={(j) => { if (j) selFor("jobs").setSel(j); setTab("jobs"); }} />}
        {tab === "targets" && <TargetsPage setBoardJobs={setBoardJobs} {...common} {...selFor("targets")} />}
        {tab === "saved" && <Jobs mode="saved" jobs={savedJobs} {...common} {...selFor("saved")} />}
        {tab === "applied" && <Jobs mode="applied" jobs={appliedJobs} {...common} {...selFor("applied")} />}
        {tab === "resume" && <ResumeTab state={state} update={update} jobs={allJobs} doc={doc} setDoc={setDoc}
          openJob={(id) => { const j = allJobs.find((x) => x.id === id); if (j) { selFor("jobs").setSel(j); setTab("jobs"); } }} />}
        {tab === "details" && <Settings part="details" state={state} update={update} />}
        {tab === "settings" && <Settings part="settings" state={state} update={update} />}
      </main>
    </div>
  );
}
