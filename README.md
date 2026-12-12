# WhisperFlow

Senior PM take-home. WhisperFlow turns speech into text and actions in the apps people already use: dictation, commands and quick capture.

This repository holds the strategy and planning documents in `docs/` and a clickable, frontend-only prototype.

- **Live prototype:** https://whisperflow-chi.vercel.app
- **Login:** see "Login" below

## Five key product bets

1. **Land with AI-native builders, expand to their GTM teams:** builders adopt first by card, and a 30-day no-card team pilot converts sales and support seats on the same domain (modeled on Clay's ~50% 1-month GTM pilot adoption).
2. **Manage zero-edit Ready-to-Send rate and tail latency:** optimize the share of dictations sent with no edits and hold key-release-to-cursor under 700 ms at p95 (tracking p99, not median p50).
3. **Ship all three modes early, graduate by quality gates:** Dictation, Quick Capture, and Command Mode reach beta by Week 10 behind flags, and Command Mode stays beta until fewer than 1 in 5 commands is undone.
4. **Sequence post-launch bets by evidence, not opinions:** 5 user interviews/week and hard gates at Weeks 6, 10, 14, and 18 pick Weeks 19 to 24 from a scored bet menu (Windows public beta, bot-free Notetaker, confidential on-device mode), with 94 attention days held unassigned for gate findings and estimate slack.
5. **Buy speech and cleanup models; own the client, router, and eval bench:** keep the Tauri client under 150 MB, route across two ASR vendors to protect $15/mo Pro margins (66%–82%), and always finish the active sentence before showing the 2,000-word paywall.

## Deliverables

| # | Deliverable | File |
|---|---|---|
| 1 | Customer profiles and targeting | [docs/customer-profiles.md](./docs/customer-profiles.md) |
| 2 | Feature list (PDF) | [docs/feature-list.pdf](./docs/feature-list.pdf), also as [Markdown](./docs/feature-list.md) |
| 3 | Roadmap with timeline view | [docs/roadmap.pdf](./docs/roadmap.pdf), narrative in [docs/roadmap.md](./docs/roadmap.md) |
| 4 | System architecture diagram (PDF) | [docs/system-architecture.pdf](./docs/system-architecture.pdf), in words in [docs/system-architecture.md](./docs/system-architecture.md) |
| 5 | Functional prototype | this repository, `src/` |
| 6 | Prompt log | [docs/promptlog.md](./docs/promptlog.md) |
| | Evidence base (53 sources) | [docs/research.md](./docs/research.md) |
| | How we measure quality | [docs/evaluation.md](./docs/evaluation.md) |

Suggested reading order: this page, the prompt log, customer profiles, roadmap, feature list, architecture.

### How the documents stay consistent

Every feature, estimate, stage and sprint lives in one file, [`scripts/plan.py`](./scripts/plan.py). The feature list and roadmap (Markdown and PDF) are generated from it. The architecture PDF is rendered from [`scripts/architecture.html`](./scripts/architecture.html) by the same command:

```bash
python3 scripts/build_docs.py
```

The script refuses to build if any sprint is over capacity, if QA is over capacity, or if a feature sits in a sprint outside its stage. PDF rendering uses Google Chrome in headless mode.

## Run the prototype locally

Needs Node.js 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

To check a production build:

```bash
npm run build && npm run start
```

## Login

| Field | Value |
|---|---|
| Email | `founder@whisperflow.ai` |
| Password | `flow2026!` |

The credentials are pre-filled on the login screen. Google and GitHub show a simulated consent step (no password is asked for) and sign in to the same account. A checkbox starts the four-step setup after login. Inside the app, **Reviewer guide** (bottom of the sidebar) jumps to any flow, switches account state, and resets the demo data.

## What the prototype covers

Everything runs in the browser: no backend, prepared answers for the samples, simulated connections and payments. Numbers shown in the app (pilot report, stats) are simulated, not measured.

The main screen is a desktop with one app open and the Flow bar floating at the bottom. You play a recording of someone talking (with real "um"s and changes of mind), or hold to talk with your own microphone, and clean text lands in the app. The margin shows every edit like a proofreader's page: fillers struck out, retracted words crossed, names underlined, snippets boxed.

| # | Flow | What to try |
|---|---|---|
| 1 | Sign in and setup | Sign in (or use Google or GitHub, which show what they share), then the four setup steps: permissions, the Fn key, your role (seeds your dictionary), a first dictation |
| 2 | Dictate into an app | On Try it, pick one of five tasks (brief a coding agent, reply in Slack, answer a Zendesk ticket, follow up a demo in Gmail, log a call in Salesforce) and press Play sample. Change the style (formal, casual, very casual) and watch the text change |
| 3 | Learns from your edits | After a dictation, change a name in the app's text box. A prompt offers to add it to your dictionary |
| 4 | Command Mode (Fn + Ctrl) | Switch to Command. On Free it offers a 14-day trial first. Then pick a spoken command; preview, accept with Tab, reject with Esc, undo |
| 5 | Quick Capture, then send it on | Switch to Capture and play the sample. The note lands in Notes with two to-dos. Send it to Slack: the first send asks you to connect once (what WhisperFlow can and can't do, the tool's consent page, which channel), then sends. Linear is already connected; Notion connects the same way |
| 6 | Connections | The apps dictation works in with no setup, with a context switch per app, and the four tools notes can go to. Connecting Google Calendar titles each captured note with the meeting you're in |
| 7 | Dictionary, snippets, style | Add a word or a snippet and see it work in the Test it box; set how formal each kind of app is |
| 8 | History and numbers | Ready-to-send rate, time saved, raw versus sent text, replay the recording |
| 9 | Weekly limit and paying | The free account starts at 1,955 of 2,000 words. The second sample crosses the limit: the text is inserted first, then "We finished your sentence" appears. Buy Pro opens a hosted payment page in test mode ("Payments by Stripe", simulated): Apple Pay or Google Pay, or a card. 4242 4242 4242 4242 pays, 4000 0025 0000 3155 asks your bank to confirm, 4000 0000 0000 9995 is declined. FOUNDER20 takes 20% off. You get a receipt to download and return to the app |
| 10 | Trial reminder and ending | In the reviewer guide pick Trial, day 12: a banner says the trial ends in two days, with both choices. Trial ended asks you to pay or continue on Free; Free keeps every word, snippet and note. A trial can't be started twice |
| 11 | Billing after paying | On Plan: change the card, download any receipt, and cancel. Cancelling asks why and offers a pause, a discount or no-retention mode; a paused plan can be resumed |
| 12 | Languages and your data | Settings: up to three languages with auto-detect, Export downloads your data as JSON, Delete asks you to type DELETE |
| 13 | Team and privacy | The 30-day Northwind pilot report (seats active by team, where they dictate, no transcripts), invites, the team data lock, no-retention mode |

**Reviewer guide** (bottom of the sidebar) jumps to any flow, switches between Free near the limit, Trial day 12, Trial ended, Pro and Team admin, and resets the demo data.

No microphone, or not on Chrome? Every path works without one:

- **Type what you'd say** under the Try it controls, ums and all. It runs through the same cleanup as the microphone.
- **Attach a recording** plays your own audio file through the Flow bar. There is no speech service behind a frontend-only prototype, so you then type what it says.
- **Test it** boxes on the Dictionary and Snippets pages show a new word or snippet working straight away.

Live microphone uses the browser's speech recognition (Chrome or Edge). Typed and spoken input use the same rule-based cleanup: it handles fillers, "actually no" corrections, dictionary words and snippets, but not full punctuation. The five samples use prepared output.

The sample audio is generated with Gemini text-to-speech (voice: Sulafat) by [`scripts/make_samples.py`](./scripts/make_samples.py), which also transcribes every clip back to check it says its script. It needs a `GEMINI_API_KEY` in the environment; the key is never stored in the repo.

## Repository layout

```
docs/        the deliverables, plus research.md and evaluation.md
scripts/     plan.py (the plan as data), build_docs.py, architecture.html, make_samples.py
src/         the Next.js prototype (lib/data.ts holds the samples and demo data)
public/      sample audio and copies of the PDFs served by the prototype
```
