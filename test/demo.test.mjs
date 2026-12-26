// Browser demo: the app's real AI functions and fact rules, run against the demo's prepared answers.
import assert from "node:assert";
import { createServer } from "vite";

const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true } });
try {
  const load = (p) => vite.ssrLoadModule(p);
  const [{ demoFetch }, { samples, seedState }, ai, ground] = [await load("/demo/bridge.ts"), await load("/demo/data.ts"), await load("/src/ai.ts"), await load("/src/ground.ts")];
  globalThis.fetch = demoFetch;
  const s = seedState(), cfg = { provider: "claude-code", key: "account" }, source = ai.sourceText(s.profile, s.about);
  for (const { job, prepared: p } of samples) {
    const kw = await ai.extractKeywords(cfg, job, source);
    assert.deepEqual(kw, p.keywords);
    const r = await ai.tailorResume(cfg, s.profile, job, kw, s.about, { include: [], omit: [] });
    // The fact rules must accept every prepared line; anything they revert was not true to the sample profile.
    assert.equal(r.summary, p.summary, job.title);
    assert.deepEqual(r.skills.slice(0, r.show.skills), p.skills, job.title);
    assert.deepEqual(r.experience.map((e) => e.details), [p.intern, p.support], job.title);
    assert.deepEqual(r.projects.slice(0, r.show.projects).map((e) => [e.title, e.details]), p.projects, job.title);
    assert.ok(r.additional.includes(`Soft Skills: ${p.softSkills}`), job.title);
    const letter = await ai.coverLetter(cfg, s.profile, job, kw, s.about, r);
    assert.ok(letter.startsWith("Dear Hiring Manager,") && letter.endsWith("Alex Tan"), job.title);
    assert.ok(ground.numbersSupported(letter, source), `${job.title}: a number in the letter is not in the profile`);
    assert.ok(!job.url && !job.website, "sample jobs must not link anywhere");
  }
  await assert.rejects(ai.extractKeywords(cfg, { ...samples[0].job, title: "Something else" }, source), /isn't available in the demo/);
  assert.equal((await fetch("https://api.openai.com/v1/models")).status, 503);

  // The screens' markup: separated contact details on the Standard letter, and job rows that are real buttons with one Tab stop.
  const { createElement: h } = await import("react"), { renderToStaticMarkup: html } = await import("react-dom/server");
  const [{ LetterPage }, { Jobs }] = [await load("/src/Resume.tsx"), await load("/src/pages/Jobs.tsx")];
  const contact = html(h(LetterPage, { p: s.profile, text: "Hi", template: "standard" })).match(/class="contact">(.*?)<\/div>/)[1].replace(/<[^>]+>/g, "");
  assert.ok(contact.startsWith(`${s.profile.email} • ${s.profile.phone} • ${s.profile.location}`), contact);
  const list = html(h(Jobs, { mode: "saved", jobs: samples.map((x) => x.job), state: s, update() {}, sel: null, setSel() {}, open() {} }));
  assert.equal(list.match(/<button class="row-open"/g).length, samples.length);
  assert.equal(list.match(/<button class="row-open" tabindex="0"/g).length, 1);
  console.log("demo ok");
} finally { await vite.close(); }
