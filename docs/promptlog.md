# WhisperFlow: AI prompt and decision log

## How I worked with AI

1. **Model routing by task:** Antigravity (Gemini) spun up a fast 45-minute v1 throwaway baseline; Claude Code (starting on Fable 5.2, then switching to Opus 5.5 when segment ranking needed sharper synthesis) drove primary research, the plan-as-data compiler, and the UI rebuild; Gemini TTS generated the voice clips; Gemini and GPT ran independent adversarial reviews.
2. **Where I overruled the AI:** six catches changed the product: (a) it missed Notetaker on the live homepage, (b) it planned capacity as if engineers hand-type without coding agents, (c) it ranked RSI users ahead of sales/support teams on an unsourced Windows claim despite the Clay pilot study, (d) it pushed coding-agent voice replies when Claude Code and Cursor already bundle voice, (e) its feature-list stage cards didn't map to the epics below and its sample clips used robotic macOS speech, and (f) it left integrations, checkout, and trial expiry as dead ends until I walked the prototype as a buyer.
3. **What I never delegated:** customer ranking, the zero-edit north-star metric, market pricing, privacy defaults, and the four stage-gate bars.
4. **How I verified:** `scripts/build_docs.py` refuses to build if any sprint or QA budget overflows; `scripts/make_samples.py` transcribes every TTS clip back against its script; Gemini and GPT audited the PDFs and code independently; every flow was clicked end to end in a browser.
5. **Note on prompts:** prompts below come from my working session transcripts, lightly trimmed for typos and brevity.

---

## 2026-12-12 10:53 to 11:43 — [Tool: Antigravity (Gemini)]
Goal: get a fast end-to-end v1 running locally to see the whole problem in a browser and expose weak assumptions early.
Prompt:
> I downloaded the WhisperFlow Senior PM take-home. Check the brief, share your thoughts on how to approach it, and build an initial end-to-end draft so I can click through it locally.

Outcome:
- **What I got:** a working Next.js prototype at `localhost:3000` and five first-draft documents in under an hour.
- **What I kept:** the nine-flow coverage, a reviewer quick-jump guide, finishing an active dictation across the 2,000-word weekly cap before showing the upgrade screen, restoring the user's clipboard after paste, and learning names from user edits.
- **What I threw away or corrected:** unmeasured figures shown in the UI as if measured (`274 ms P50`, `79.5%` gross margin), an indefensible `550 ms` p95 latency promise, technical errors (`Llama 3.3 8B`, which does not exist, and double-tap `Fn`, which macOS already binds to its own dictation), an 18-week schedule with `282 of 288` days booked and zero room for code signing or updates, and a busy dashboard UI full of pipeline jargon (`VAD 12ms -> ASR 94ms`).

---

## 2026-12-12 11:52 — [Tool: Claude Code (Fable 5.2)]
Goal: run an adversarial audit of v1 against the brief and the live category leader before rewriting anything.
Prompt:
> Check the Downloads folder for the interview assignment doc. Audit all deliverables built so far: do extra research going through all available details of Wispr Flow AI, run a strict critique across the strategy, roadmap, architecture, and prototype, and show me what needs to be rebuilt.

Outcome:
- **What I got:** a full audit of all five documents, the PDFs, and the code, plus type-check and lint runs (which caught two lint errors v1 missed). Claude paused to put product decisions to me instead of guessing.
- **What I kept:** the ten-epic backbone and feature IDs so code and docs could stay linked.
- **What I threw away or corrected:** every unsourced metric, the rigid 18-week upfront feature schedule (replaced next with an iterative, metric-gated agile roadmap), and the claim that meeting notes were a category we should permanently ignore.

---

## 2026-12-12 12:04 to 12:11 — [Tool: Claude Code (Fable 5.2)]
Goal: force primary-source research after catching the model recommending scope cuts without reading the live homepage.
Prompt:
> Did you check their website before asking these questions? https://wisprflow.ai/

Outcome:
- **What I got:** Claude had read pricing, help-centre, and engineering posts but missed the homepage, where Notetaker (bot-free computer audio + mic capture) sits beside Dictation on every plan. I had it read the homepage, Notetaker page, changelog, audience pages, and privacy pages before continuing. Thirteen parallel web-research briefs produced `docs/research.md` (later expanded to 53 sources), tagging every claim as company-reported, third-party, or unverified.
- **What I kept:** the leader's published north-star metric (**share of dictations sent with no edits**, `79.4%` on their internal set `[S8]`, `[S22]`), their `700 ms` latency budget managed at `p90` and `p99` `[S23]`, `[S25]`, and documented user pain points (`~800 MB` Electron memory footprint, early-2026 screen-context privacy backlash, clipped first words, non-QWERTY paste failures `[S34]`, `[S35]`).
- **What I threw away or corrected:** third-party blog revenue guesses with no disclosed method; Notetaker moved from "out of scope" to a gated Week 19 to 24 bet (`Epic 11`) using no meeting bot.

---

## 2026-12-12 12:26 — [Tool: Claude Code (Fable 5.2)]
Goal: replace 2022 hand-typing capacity math with an AI-native delivery model, set privacy defaults, and tie sequencing to GTM and user evidence.
Prompt:
> Check their release log and how AI-native teams ship today. Did the brief say our 4 engineers code without AI tools and QA has no automation? Sequencing decisions must be driven by GTM, success metrics, milestone gates, and weekly user interviews, prioritizing iteratively on revenue, retention, and competitive wedges.

Outcome:
- **What I got:** a 24-week, five-stage plan where all three core modes (Dictation, Quick Capture, Command Mode) reach beta users by Week 10 behind feature flags and widen only when quality bars pass.
- **What I kept:** verification as the real bottleneck. Where tests lag, industry data shows pull-request review times and incidents jump sharply `[S42]`, and agentic QA tools still do not cover native macOS audio or permissions `[S43]`. So native OS/audio work (`Class C`) keeps `0.80` of hand-written estimates (versus `0.55` for pipeline/prompts and `0.35` for web/glue), and QA builds an automated 200-clip golden-audio and 12-app insertion harness (`F-0.5`) in Sprints 1 and 2.
- **What I threw away or corrected:** overruled the model's "Trust first" recommendation (context and training off by default) and chose to match the live product: context awareness ships **on by default** (`F-8.6`) with clear first-run disclosure, per-app off switches, hard auto-mute on password fields and password managers (`F-8.3`), and an admin team-wide policy lock (`F-9.3`), because accuracy on names and identifiers is the product.

---

## 2026-12-12 12:40 — [Tool: Claude Code (Fable 5.2) + Python (`scripts/plan.py`)]
Goal: encode the feature list and roadmap as data so numbers cannot contradict each other across Markdown and PDFs.
Prompt:
> Put every feature, estimate, stage, engineer lane, and sprint into `scripts/plan.py` and generate `feature-list.md`, `roadmap.md`, and the PDFs from `scripts/build_docs.py`. Make the script fail if any sprint or QA budget is over capacity.

Outcome:
- **What I got:** `480` gross engineer days across 24 weeks, `35%` held back (`15%` user calls, support, releases; `20%` rework), `312` plannable attention days (`26.0` per sprint), `218` planned (`177.5` features + `40.5` ongoing quality loop), `94` left unassigned for gate evidence, and `86 of 90` QA days.
- **What I kept:** automated capacity enforcement and transparent low/high Pro unit-cost math in `docs/system-architecture.md` (`440` speech minutes/month -> `$2.77` to `$5.06` monthly cost, or `82%` to `66%` gross margin on `$15` Pro, showing why owning a dual-vendor ASR router matters).
- **What I threw away or corrected:** the compiler caught Sprint 5 over capacity (`28 of 26` days), two lanes above 125%, QA at `110 of 90` days, and an out-of-stage sprint assignment on the first run. Tightened `roadmap.pdf` from four pages to two and aligned Mac public launch to Week 11 everywhere.

---

## 2026-12-12 12:54 — [Tool: Claude Code (Fable 5.2)]
Goal: challenge the model's top-scored builder differentiator against platform bundling risk.
Prompt:
> If Claude, Codex, and Gemini harnesses already have built-in voice input, why is "voice replies to coding agents" so important as our top bet?

Outcome:
- **What I got:** confirmation that Claude Code (`/voice`), Cursor, and Antigravity all ship native voice input inside their own windows (`[S48]`, `[S49]`). Building inside a single IDE repeats the mistake of building what platform owners bundle free.
- **What I kept:** market pricing (`2,000` words/week Free, 14-day Pro trial with no card, `$15` monthly / `$12` yearly Pro, `$24` / `$20` Team) and keeping the unassigned engineer days open for Gate 3 and Gate 4 evidence.
- **What I threw away or corrected:** demoted `F-3.9` (*Voice replies to coding agents*) from `3.80` (top bet) to `2.30` and removed it from the 24-week sprint plan. Rewrote our builder positioning around **one voice layer with one shared vocabulary across every tool in the workday** (editor, terminal, chat, tickets, CRM, email), added IDE native voice to the risk table (watched via share of dictations by app), and added **On-device mode for confidential code (`F-2.6`, score 3.25)** to the Gate 4 bet menu.

---

## 2026-12-12 13:03 — [Tool: Claude Code (switched from Fable 5.2 to Opus 5.5)]
Goal: fix a flawed customer ranking using B2B pilot evidence, and rebuild the prototype so it feels like a real product.
Prompt:
> Fable 5.2 placed RSI users before sales and support teams. Check the Clay case study: https://wisprflow.ai/case-study/clay. Also, the prototype still doesn't look like a real product.

Outcome:
- **What I got:** rescored customer profiles (`Builders 90`, `GTM Sales/Support/Success 87`, `People who need voice 75`, `Multilingual South Asia 65`, `Students 54`) with an explicit `25%` Revenue per Account weight, plus a ground-up rebuild of `src/`.
- **What I kept:** Clay is the only company-level case study of six published (`~50%` of Clay's GTM/revenue org adopted in a 1-month pilot `[S50]`, `[S53]`). Reframed Builders and GTM as **one land-and-expand motion**: land with card-paying builders, then offer a **30-day team pilot (`F-9.6`, up to 25 seats, target 40% active at Day 30)** to sales and support colleagues on the same domain, backed by GTM app profiles (`F-3.10`) and starter snippet packs (`F-5.6`). Rebuilt the prototype in a warm paper-and-ink aesthetic: one mock desktop app with the floating Flow bar, clean text landing in the composer, a proofreader margin marking every edit, five scenarios matching the ranking (two builder, three sales/support), and `Team` opening directly on the Northwind 30-day pilot report (`72%` seats active, zero transcripts shown).
- **What I threw away or corrected:** deleted the unsourced *"half of GTM teams are on Windows"* claim (logged as Assumption A4 to measure from waitlist and first pilots); moved `F-5.5` from Sprint 7 to Sprint 9 when `build_docs.py` caught Engineer 2 overloaded; fixed wrapped code, a low-contrast `Hold Fn` hint, an unexpanded Gmail composer, and a dark-on-dark login logo during browser checks.

---

## 2026-12-12 13:38 — [Tool: Claude Code (Opus 5.5)]
Goal: add a pre-launch evaluation specification (`docs/evaluation.md`), codify our iterative squad operating practices, and close every gap flagged by two independent reviewer models.
Prompt:
> Before we claim any quality numbers, add an evaluation spec (`docs/evaluation.md`) with a held-out benchmark set, strict metrics, and PR release gates, plus a "How we work" section in the roadmap covering weekly iterative shipping and engineer spec ownership. Also review and fix every verified finding from running our docs, PDFs, and prototype past Gemini and GPT.

Outcome:
- **What I got:** `docs/evaluation.md` (*Dictation Bench*: `600` clips at Gate 1 growing to `1,500`, `70/30` held-out test/dev split, 11 stratified buckets including accents, noisy/Bluetooth audio, code identifiers, changes of mind, and mixed Bangla-English / Hindi-English), a "How we work" section in `roadmap.md` (engineers own specs end to end, weekly staged rollouts `5% -> 25% -> 100%`, metrics written before code), and eight verified fixes across the PDFs, `README.md`, and `src/`.
- **What I kept:** In my current role shipping a production conversational AI assistant, a `98%` API success rate hid a `52%` true downstream issue rate, so offline benchmarks here are paired monthly against the live on-device edit watcher (if offline and online Ready-to-Send drift by `>10` points, the test set is refreshed). Every pipeline PR runs a 200-clip smoke test and blocks if strict Ready-to-Send drops `>1` point or hallucinated added content exceeds `0.5%`. Also kept `Type what you'd say`, `Attach a recording`, and live `Test it` boxes on `Dictionary` and `Snippets` so every path works in any browser without microphone access.
- **What I threw away or corrected:** stated explicitly at the top of `evaluation.md` that zero benchmark scores exist yet (method first, numbers at Gate 1), and excluded user-chosen email greetings/sign-offs from the added-content penalty; eliminated orphaned table headers and a doubled heading across Pages 4 to 6 of `feature-list.pdf`; updated Gate 3 at Week 14 to measure 30-day paid conversion on the Week 9 closed-beta cohort first (confirming launch users at Week 16); restricted Ready-to-Send % in `History` to dictations only; routed `Reviewer guide` items 4 and 5 straight into `Command` and `Capture` modes; and fixed a self-correction bug exposed by the new typing box (`"starts on monday, no wait, on tuesday"` now resolves cleanly to `"starts on Tuesday"`).

---

## 2026-12-12 14:21 — [Tool: Claude Code (Opus 5.5) + Gemini TTS (`scripts/make_samples.py`)]
Goal: clarify epic-to-stage mapping on `feature-list.pdf`, check whether voice output belongs in WhisperFlow, and replace robotic OS TTS sample clips with natural voices.
Prompt:
> This portion in the feature list is confusing: either correlate it with the epics or put it in a proper order.
>
> Also, in other AI tools (Gemini, GPT) users can choose what voice they interact with, and our current voices sound robotic. You could let me hear and choose, or let users choose. Or, since dictation is the main USP, decide to remove voice choice altogether unless the brief asked for it or Wispr Flow does it heavily. Regardless, before making changes on this, take my decisions and share your findings.

Outcome:
- **What I got:** verification that Wispr Flow has no voice output or voice picker anywhere (voice pickers belong to assistants that talk back, whereas WhisperFlow is speech in, text and actions out), plus a 10-voice Gemini TTS audition pipeline (`scripts/make_samples.py`).
- **What I kept:** listed exact epic numbers on each stage summary card (rather than misleading `Epic 0 to N` ranges, since epics span multiple stages) with matching stage colors across `feature-list.pdf` and `roadmap.pdf`; kept voice pickers out of the prototype, logged accessibility read-back as a sized later item (`F-12.4`), and refined `Not building` to exclude voice cloning. Selected Gemini voice **Sulafat** for all seven sample clips.
- **What I threw away or corrected:** partway through the 10-voice audition, the newest Gemini speech model hit its free daily quota. Updated `scripts/make_samples.py` to fall back automatically to the prior TTS model with the same voice and **transcribe every generated clip back** to compare heard text against the script (all seven clips matched 100%).

---

## 2026-12-12 15:05 to 15:40 — [Tool: Claude Code (Opus 5.5)]
Goal: close missing buyer and activation journeys across app integrations, payment gateway states, trial expiration, and account data controls.
Prompt:
> Everything is fine up until now, but certain queries need answers. The Try it page lets users listen or dictate, but where are the demo funnel journeys for connecting these platforms, i.e. the integrations? Without a guided journey to connect different platforms, the journey seems incomplete. Also, the Pro starting journey does not have Stripe or another payment gateway as a dummy for a proper journey. See where else things are incomplete.

Outcome:
- **What I got:** end-to-end interactive flows across 13 testable journeys, verified in a browser with clean `eslint`, `tsc`, and `next build`.
- **What I kept:**
  1. **Connect at first use + `Connections` page:** dictation needs zero setup across 16 listed apps (each with a per-app context toggle), while clicking *Send to Slack* or *Send to Notion* on a captured note launches a one-time OAuth permission, Deny/Allow consent step, and channel picker right where intent is highest. Connecting Google Calendar titles captured notes with the active meeting.
  2. **Hosted test-mode checkout ("Payments by Stripe", simulated):** address-bar handoff, Apple Pay / Google Pay, public test-card outcomes (`4242...` success, `4000 0025 0000 3155` 3DS bank check, `4000 0000 0000 9995` decline), `FOUNDER20` 20% discount, downloadable receipt, card-on-file replacement, and pause/resume billing.
  3. **Trial lifecycle & account hygiene:** Day-12 reminder banner, Trial-Ended prompt (pay or drop to Free with zero lost words/notes; no second free trial), up to three dictation languages with auto-detect, real `.json` data export, `DELETE`-typed account deletion returning to sign-in, and Google/GitHub OAuth consent screens.
- **What I threw away or corrected:** rejected building a fake Mac binary download step or full referral ledger in the frontend mock; caught and fixed three state bugs during browser walk-throughs (a seeded note marked *"In Linear"* while Linear showed disconnected, the trial banner quoting yearly price when monthly checkout opened, and the sidebar showing `"0 days left"` after trial expiry).
