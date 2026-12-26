import { demoDesktop, demoFetch, onSay } from "./bridge";
import "./demo.css";

/** Browser demo entry: put the stand-ins in place, add the demo bar, then start the real app. */
window.fetch = demoFetch;
window.desktop = demoDesktop;

const LABEL = "Demo with a made-up person and jobs. AI text was prepared in advance. Changes stay in this browser.";
const bar = document.createElement("div");
bar.className = "demo-bar app-chrome";
const text = document.createElement("span");
text.setAttribute("role", "status");
text.textContent = LABEL;
const reset = document.createElement("button");
reset.className = "ghost small";
reset.textContent = "Start over";
reset.onclick = () => { try { localStorage.removeItem("autoresume"); } catch { /* storage blocked */ } location.reload(); };
bar.append(text, reset);
document.body.prepend(bar);

let timer = 0;
/** Show a message in the demo bar for a few seconds. */
const say = (msg: string) => {
  text.textContent = msg;
  bar.classList.add("on");
  clearTimeout(timer);
  timer = window.setTimeout(() => { text.textContent = LABEL; bar.classList.remove("on"); }, 7000);
};
onSay(say);

// Links in the sample data (no address, example.com, the phone number) go nowhere real.
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest?.("a");
  if (!a || (a.hasAttribute("href") && !/^tel:|[/@.]example\.com/.test(a.href))) return;
  e.preventDefault();
  say("This is sample data, so the link goes nowhere.");
}, true);

// Nobody should type a real password or API key into a demo, and job rows need to be reachable with the keyboard.
new MutationObserver(() => {
  for (const el of document.querySelectorAll<HTMLInputElement>("input[type=password]:enabled")) { el.disabled = true; el.placeholder = "Not available in the demo"; }
  for (const o of document.querySelectorAll<HTMLOptionElement>("option:enabled")) if (o.text.endsWith("(no key)") && !/-(cli|code)$/.test(o.value)) o.disabled = true;
  for (const row of document.querySelectorAll<HTMLElement>(".job-row:not([tabindex])")) row.tabIndex = 0;
}).observe(document.getElementById("root")!, { childList: true, subtree: true });
document.addEventListener("keydown", (e) => {
  const el = e.target as HTMLElement;
  if ((e.key === "Enter" || e.key === " ") && el.matches(".job-row")) { e.preventDefault(); el.click(); }
});

void import("../src/main");
