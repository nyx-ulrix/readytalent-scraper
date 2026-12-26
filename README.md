# AutoResume

**Find a job, then send a resume written for it.** A desktop app for Windows and macOS that collects job postings and turns your details into tailored A4 resumes and cover letters.

[**Live demo**](https://autoresume-demo.liewjiaen.com) · [Download](https://github.com/nyx-ulrix/readytalent-scraper/releases/latest) · [User guide](docs/GUIDE.md) · [Architecture](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Decisions](docs/DECISIONS.md) · [Development](docs/DEVELOPMENT.md) · [Troubleshooting](docs/TROUBLESHOOTING.md)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React 19](https://img.shields.io/badge/React_19-087EA4?logo=react&logoColor=white)
![Electron 37](https://img.shields.io/badge/Electron_37-2B2E3A?logo=electron&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite_8-646CFF?logo=vite&logoColor=white)
![Node.js 22.6+](https://img.shields.io/badge/Node.js_22.6+-417E38?logo=nodedotjs&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?logo=githubactions&logoColor=white)

Students at the Singapore Institute of Technology (SIT) look for work across the ReadyTalent portal, LinkedIn and Indeed, and each application needs its own resume. AutoResume gathers those postings in one list, shows which of a job's keywords you already cover, and writes a resume and cover letter for it. The AI may only use facts you gave it, and code checks each resume afterwards. Your data stays on your own devices, apart from the text you send to your chosen AI provider.

![AutoResume demo: jobs, a job with ATS keywords, Find jobs, Targets, the A4 resume, Details and Settings](docs/media/autoresume-demo.gif)

[Watch the full recording](docs/media/autoresume-demo.mp4). The demo uses a made-up profile ("Alex Tan") and made-up jobs.

## Contents

[Features](#features) · [Screens](#screens) · [Skills demonstrated](#skills-demonstrated) · [System diagram](#system-diagram) · [Data flow](#data-flow) · [Engineering trade-offs](#engineering-trade-offs) · [Tech stack](#tech-stack) · [Download](#download) · [Run from source](#run-from-source) · [Configuration](#configuration) · [Testing](#testing) · [Deployment](#deployment) · [Known limits](#known-limits) · [Project structure](#project-structure) · [Documentation](#documentation)

## Features

| Area | What you can do |
| --- | --- |
| Job sources | Collect jobs from SIT ReadyTalent (it signs in for you), LinkedIn and Indeed, or paste any job link or text. |
| Tailored documents | Get a keyword match, a resume of up to two A4 pages and a one-page cover letter for each job. Choose from four templates, edit by hand and export a PDF with clickable links. |
| Grounded AI | A fact-check pass and fixed rules undo invented numbers, skills and employers. |
| Your own AI | Use your own key for Gemini, OpenAI, Qwen, Claude or Perplexity, or your own Gemini CLI or Claude Code sign-in. |
| Job tracking | Save jobs and mark them applied, rejected, not hiring or not interested. Filter by pay, skills, programme and distance, and export to CSV. |
| ReadyTalent sync | Each scrape reads your ReadyTalent applications and shows their status, such as "Shortlisted". |
| Nightly scrape | Refresh ReadyTalent once a day at a time you pick, while the app is open. |
| Pay in any currency | Compare US$, RM, €, £, ₹ and other pay as SGD a month at today's rate. |
| Closing soon | See the jobs that close soonest. |
| Targets | Type a job title to get an example posting, search terms and a "most like this" ranking. |
| Phone and tablet | Use the same interface over your home Wi-Fi, synced with the laptop. |

## Screens

| Jobs | A job with ATS keywords | Find jobs |
| --- | --- | --- |
| ![Jobs list](docs/media/01-jobs.png) | ![Job detail](docs/media/02-job-detail.png) | ![Find jobs](docs/media/03-find-jobs.png) |
| **Pay in another currency, shown in SGD** | **ReadyTalent's own application status** | **Targets** |
| ![Foreign pay converted to SGD](docs/media/02b-foreign-pay.png) | ![Applied job tagged Shortlisted](docs/media/08-applied-status.png) | ![Targets](docs/media/04-targets.png) |
| **Resume (A4) with availability** | **Details** | **Settings: nightly scrape** |
| ![Resume](docs/media/05-resume.png) | ![Details](docs/media/06-details.png) | ![Settings](docs/media/07-settings.png) |

## Skills demonstrated

| Skill | Where to see it |
| --- | --- |
| Checking AI output with code | [`src/ground.ts`](src/ground.ts) restores facts and drops invented entries, tested in [`test/ground.test.ts`](test/ground.test.ts) |
| Working with several AI providers | [`src/ai.ts`](src/ai.ts) handles five provider APIs, model listing and fallbacks. [`electron/accountai.cjs`](electron/accountai.cjs) runs signed-in command-line tools. |
| Scraping behind a sign-in | [`electron/scrape.cjs`](electron/scrape.cjs) calls the portal's own API from inside the signed-in page |
| Structured data extraction | [`electron/boards.cjs`](electron/boards.cjs) reads schema.org job data and LinkedIn and Indeed pages |
| Multi-device sync | [`src/store.ts`](src/store.ts) replays local changes when the server refuses a stale save |
| Print layout | [`src/Resume.tsx`](src/Resume.tsx) measures the page and finds the largest size that fits A4 |
| Credential handling | [`electron/main.cjs`](electron/main.cjs) encrypts the sign-in with Windows DPAPI or the macOS Keychain |
| Release automation | [`release.yml`](.github/workflows/release.yml) tests, builds and publishes Windows and macOS installers |

## System diagram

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

## Data flow

How one tailored resume is made:

```mermaid
flowchart LR
  JOB["Saved job posting"] --> KW["Extract ATS keywords"]
  ME["Your details<br/>and notes"] --> KW
  KW --> DR["AI drafts the resume"]
  ME --> DR
  DR --> FC["AI fact-checks the draft"]
  FC --> GR["Fixed rules undo<br/>unsupported facts"]
  ME --> GR
  GR --> FIT["Fit to A4 pages"]
  FIT --> PDF["PDF"]
```

The [architecture guide](docs/ARCHITECTURE.md) has diagrams for saving, scraping, page fitting, AI routing and releases.

## Engineering trade-offs

| Choice | Benefit | Cost |
| --- | --- | --- |
| [Desktop app with a local server](docs/DECISIONS.md#adr-1-a-desktop-app-that-serves-its-own-interface-over-the-local-network) | One interface on every device, with no cloud account | The laptop must be on, and the server has no sign-in |
| [Scrape through the portal's own API](docs/DECISIONS.md#adr-2-read-readytalent-from-inside-the-signed-in-page) | Structured data instead of page parsing | Breaks if the portal changes its API |
| [Fixed rules after the AI](docs/DECISIONS.md#adr-4-check-ai-output-with-fixed-rules) | Repeatable, testable checks | Sometimes undoes a good rewrite |
| [Revision-checked saves](docs/DECISIONS.md#adr-6-refuse-stale-saves-and-replay-local-changes) | An old tab can't overwrite newer data | Each save sends the whole state |
| [Users bring their own AI](docs/DECISIONS.md#adr-9-users-bring-their-own-ai-key-or-account) | No shared key and no extra server | More setup, and keys are stored unencrypted on each device |
| [Fit pages by measuring them](docs/DECISIONS.md#adr-10-fit-tailored-resumes-to-two-pages-by-measuring-them) | Page breaks match the PDF | More complex layout code |

All eleven are in the [decision records](docs/DECISIONS.md).

## Tech stack

Electron 37 · React 19 · TypeScript 5 · Vite 8 · Node.js · electron-builder · pnpm · GitHub Actions

Services it can use: OneMap and OpenStreetMap for distances, open.er-api.com for exchange rates, and OpenRouter's public list for model prices. [What each service is for](docs/ARCHITECTURE.md#platforms-and-services)

## Download

Get the latest version from the [releases page](https://github.com/nyx-ulrix/readytalent-scraper/releases/latest).

| Your computer | File |
| --- | --- |
| Windows 10/11 | `AutoResume-Setup-<version>-win-x64.exe` |
| Mac with an Apple chip (M1 or later) | `AutoResume-<version>-mac-arm64.dmg` |
| Mac with an Intel processor | `AutoResume-<version>-mac-x64.dmg` |

Not sure which Mac you have? Open the Apple menu → **About This Mac**. "Chip: Apple M…" means the arm64 file, and "Processor: Intel" means the x64 file. The `.zip` files contain the same Mac apps.

The apps aren't signed by a paid publisher, so both systems warn you the first time. Follow the steps for [Windows](docs/GUIDE.md#install-on-windows) or [macOS](docs/GUIDE.md#install-on-macos), then the [first-time setup](docs/GUIDE.md#first-time-setup).

## Run from source

You need Node.js 22.6 or newer and pnpm 11, on Windows or macOS.

```bash
git clone https://github.com/nyx-ulrix/readytalent-scraper.git
cd readytalent-scraper
pnpm install
pnpm start
```

`pnpm start` builds the interface and opens the desktop app. The [development guide](docs/DEVELOPMENT.md) covers the browser-only dev server, installers and releases.

## Configuration

There are no environment variables or config files. Everything is set in the app under **Settings**:

- An AI provider, with your own key or signed-in account. Browsing and saving jobs works without one.
- Your ReadyTalent sign-in, needed only to scrape ReadyTalent.
- The time of the nightly scrape.
- Whether to ask before each AI action.

## Testing

```bash
pnpm test                    # self-checks
pnpm exec tsc --noEmit -p .  # type check
```

Eleven small Node scripts check the fact rules, merging, search filters, link parsing, pay, distances, the Markdown and CSV formats, and ReadyTalent extraction on a mocked portal and the browser demo's sample answers. [What each test covers](docs/ARCHITECTURE.md#tests)

## Deployment

Pushing a `v*` tag starts a GitHub Actions workflow that runs the checks, builds the Windows and macOS installers and publishes a GitHub release. There is no server to deploy. [Release steps](docs/DEVELOPMENT.md#release)

## Known limits

- The phone page has no password. Allow the app on private networks only, because anyone who can open the address can see your details and AI keys.
- Scraping and searching run on the laptop, which must be on.
- Scrapers can break when a job site changes its pages.
- Read each document before you send it. The rules catch invented facts, not every exaggeration.

[All known limits](docs/ARCHITECTURE.md#known-limits)

## Project structure

```text
electron/         Desktop app: local server, scrapers, signed-in AI tools, PDF export
src/              React interface
  pages/          One file per tab
  ai.ts           AI providers, prompts and tailoring
  ground.ts       Fact rules
  store.ts        Multi-device saving
  Resume.tsx      A4 templates and page fitting
demo/             Browser demo: sample data and stand-ins for the desktop app
test/             Self-checks
docs/             Guides, diagrams and screenshots
graphify-out/     Generated map of the code
public/           Icons and web app manifest
resources/        Installer icons
.github/          Release workflow and notes
```

## Documentation

| Document | What it covers |
| --- | --- |
| [User guide](docs/GUIDE.md) | Installing, first-time setup, a tutorial and every screen |
| [Architecture](docs/ARCHITECTURE.md) | Diagrams, data storage, how each part behaves, services and known limits |
| [API reference](docs/API.md) | The local HTTP API and the desktop bridge |
| [Decision records](docs/DECISIONS.md) | Why the main choices were made and what they cost |
| [Development guide](docs/DEVELOPMENT.md) | Running, testing, extending and releasing the app |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Common problems and questions |
