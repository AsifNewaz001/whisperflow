# WhisperFlow: 24-week roadmap

The timeline view is [roadmap.pdf](./roadmap.pdf). Tables in this file are generated from `scripts/plan.py`, the same data as the feature list, so the numbers cannot drift apart. Source numbers like [S21] refer to [research.md](./research.md).

## 1. How this roadmap works

1. **Stages end in gates.** A gate is a short list of measurements and a decision. Weeks 1 to 10 are committed scope, because we know what a dictation product needs in order to exist. From gate 3 on, the order follows evidence.
2. **Sequence is decided by three things:** revenue, retention, and where we can be different from the alternatives. Features are scored on those three plus the strength of the user evidence (section 8).
3. **Users are in the loop every week.** Five conversations a week, one per engineer and QA in rotation, summarised on one page for Monday planning. The leader's own team works this way: "talking to users, building things, and shipping things themselves every week" [S15].
4. **The team is AI-native.** Engineers direct coding agents; the leader reports that less than 1% of its code is written by hand [S15]. So the plan is not limited by how fast code can be typed. It is limited by how fast changes can be verified on real machines and how fast users can teach us what to build. Capacity is planned in attention days for that reason.
5. **All three modes are built early and released by quality.** Dictation, Quick Capture and Command Mode are all in beta users' hands by week 10. Each one widens only when its own measure passes.

## 2. Capacity

| | Engineers | QA |
|---|---|---|
| People | 4 | 1 |
| Days in 24 weeks | 480 | 120 |
| Held for user calls, support, on-call, releases | 15% | 25% (release checks, triage) |
| Held for rework and surprises | 20% | n/a |
| Plannable days | 312 (26.0 a sprint) | 90 |
| Planned | 218: 177.5 on features, 40.5 on the quality loop | 86 |
| Left unassigned on purpose | 94 | 4 |

**How estimates were made.** Each feature has a hand-written estimate (what we would have quoted without agents) and a class of work. The class sets how many attention days remain:

| Class | Kind of work | Attention days per hand-written day |
|---|---|---|
| A | web and glue | 0.35 |
| B | pipeline and prompts | 0.55 |
| C | OS and audio | 0.8 |

These factors are assumptions and the weakest numbers in this plan. The direction is supported: the heaviest AI users merge 2.3 times what they did a year ago, and Stripe merges more than 1,300 agent-written pull requests a week [S40], [S41]. The limits are also documented: review time and incidents rise where tests lag [S42], and none of the agentic test tools we found covers native desktop apps, audio or OS permissions [S43]. That is why OS and audio work keeps 80% of its hand-written estimate, and why QA builds a test system in sprint 1 instead of testing by hand.

**Recalibration.** After sprint 1 we compare attention days planned with attention days spent and reset the three factors. The unassigned days absorb the difference in either direction.

**The quality loop.** From sprint 4, part of three lanes is reserved every sprint for work with no feature ID: fixing the lowest-scoring apps and clip types from the weekly review. For a dictation product this is most of what makes users stay.

## 3. Team

| Lane | Owns | Also |
|---|---|---|
| Engineer 1: client and OS | Desktop shell, hotkeys, indicator, insertion, context reader, Windows client | Release captain in rotation |
| Engineer 2: voice pipeline | Capture, transport, speech router, cleanup and command models, test clips | Vendor relationships |
| Engineer 3: product surfaces | Onboarding, web workspace, history, dictionary, capture and command screens | Design lead (there is no designer); help centre |
| Engineer 4: platform and growth | Sign-in, flags, metrics, billing, limits, teams, website, referral | Data for every gate review |
| QA | The test system: golden audio, app matrix on real machines, agent-written web tests, release gates | Runs the weekly quality review |

### How we work

- **Engineers own features end to end,** from the one-page spec to the number that says it worked. Nobody waits for a finished spec; writing it is part of the job.
- **Small, reviewed changes, shipped weekly.** Releases go out every week from sprint 2, behind flags and a staged rollout (5%, 25%, 100%). The leader ships about seven releases a month [S34].
- **Agents write much of the code; people own it.** Every change has a named engineer who reviewed it and can explain it. The thinking, the spec and the judgement on quality stay with people.
- **A new person ships to production in their first week,** on a small, real change.
- **Every feature starts with its measure.** The acceptance line in the feature list is written before the work begins.
- **Quality is decided by the test set,** not by opinion: see [evaluation.md](./evaluation.md).
- **Everyone talks to users.** One conversation a week each, in rotation, summarised on one page for Monday planning.

## 4. Stages

| Stage | Weeks | Outcome | Go-to-market motion | Features | Attention days | Capacity |
|---|---|---|---|---|---|---|
| 1. Prove the core | 1 to 6 | 30 design partners dictate daily on Mac | Hand-picked | 23 | 63.5 | 78 |
| 2. Closed beta | 7 to 10 | All three modes with 500 invited users; billing on | Invite-only | 20 | 50 | 52 |
| 3. Public launch | 11 to 12 | Mac public launch in week 11, then follow-through | Public launch 1 | 10 | 25 | 26 |
| 4. Expand | 13 to 18 | Team pilots with sales and support, Windows closed beta | Land and expand | 16 | 47 | 78 |
| 5. Bets | 19 to 24 | Windows public beta, then bets chosen at gate 4 | Launch 2 and experiments | 7 | 32.5 | 78 |

Attention days here sum the sprint work done in those weeks (including the quality loop from sprint 4, plus 2 days of F-8.6 started in sprint 3 before it ships in stage 2, which is why stages 1 and 2 show 63.5 and 50 days here versus 61.5 and 43 feature-ship days in the feature list).

## 5. Sprint plan

Feature IDs by lane and two-week sprint. Names and acceptance are in [feature-list.md](./feature-list.md).

| Sprint | Weeks | Stage | Engineer 1 | Engineer 2 | Engineer 3 | Engineer 4 | Days used |
|---|---|---|---|---|---|---|---|
| S1 | 1 to 2 | 1. Prove the core | F-0.1, F-1.3 | F-2.2 | F-2.5 | F-0.3, F-0.5, F-0.6, F-1.1 | 19.5 of 26.0 |
| S2 | 3 to 4 | 1. Prove the core | F-2.1, F-3.3 | F-2.3, F-2.4 | F-1.2, F-5.1 | F-0.4, F-0.5, F-1.7 | 24 of 26.0 |
| S3 | 5 to 6 | 1. Prove the core | F-0.2, F-3.3, F-8.6 | F-2.7, F-3.1, F-3.5 | F-6.1, F-8.1 | F-8.2 | 20 of 26.0 |
| S4 | 7 to 8 | 2. Closed beta | F-3.6, F-8.6, quality loop | F-2.8, F-3.2, quality loop | F-0.7, F-1.4, F-5.3, F-6.5, quality loop | F-1.8, F-7.1, F-7.2, F-8.3 | 25 of 26.0 |
| S5 | 9 to 10 | 2. Closed beta | F-3.6, quality loop | F-4.1, quality loop | F-4.2, F-4.3, quality loop | F-0.9, F-0.10, F-7.3, F-7.4, F-8.4 | 25 of 26.0 |
| S6 | 11 to 12 | 3. Public launch | F-10.1, quality loop | F-1.6, F-3.8, quality loop | F-0.8, F-5.2, quality loop | F-1.5, F-3.4, F-6.3, F-6.4, F-7.5, F-7.7 | 25 of 26.0 |
| S7 | 13 to 14 | 4. Expand | F-10.1, quality loop | F-3.10, F-4.4, F-6.2, quality loop | F-4.5, quality loop | F-9.1 | 16.5 of 26.0 |
| S8 | 15 to 16 | 4. Expand | F-10.1, quality loop | F-7.6, F-10.2, quality loop | F-5.4, F-5.6, F-9.2, F-9.4, quality loop | F-9.1, F-9.3 | 19.5 of 26.0 |
| S9 | 17 to 18 | 4. Expand | quality loop | F-5.5, F-10.2, quality loop | F-8.5, quality loop | F-9.6 | 11 of 26.0 |
| S10 | 19 to 20 | 5. Bets | F-11.1, quality loop | F-3.7, quality loop | quality loop | F-7.8 | 12 of 26.0 |
| S11 | 21 to 22 | 5. Bets | F-11.1, quality loop | F-11.2, quality loop | F-11.3, quality loop | F-11.4 | 14 of 26.0 |
| S12 | 23 to 24 | 5. Bets | quality loop | F-4.6, quality loop | quality loop | unassigned | 6.5 of 26.0 |

## 6. Gates

| Gate | End of week | Question | What we look at | If we miss, or what it changes |
|---|---|---|---|---|
| G1 | 6 | Is the core good enough to widen? | Ready-to-send rate of 60% or more across 30 design partners; p95 time from key release to text of 900 ms or less; Insertion works in 97% or more of attempts on the top 12 apps; 10 of 30 partners would be 'very disappointed' to lose it | Miss: stay in alpha two more weeks and fix the lowest-scoring app or clip category; beta invites wait. |
| G2 | 10 | Do we launch publicly? | Ready-to-send rate of 70% or more; p95 of 700 ms or less; p99 tracked per user; Half of week-1 beta users still dictating in week 2; Crash-free sessions of 99.5% or more; Command Mode: fewer than 1 in 4 commands undone (25%) to open at launch as a beta; the beta label comes off under 1 in 5 (20%) | Miss on quality or latency: launch slips a sprint. Miss on Command Mode (>25% undone): launch proceeds, the mode stays behind an opt-in flag. |
| G3 | 14 | Did launch work, and where is the pull? | 70% of installs make a first dictation within 10 minutes; 35% of new users dictate on day 7; 8% of closed-beta users who saw pricing pay within 30 days (billing opened in week 9, so the window closes by week 13; the leader reports about 20%). The launch cohort is read at week 16; Top three churn reasons and top three requests from 20 interviews | Outcome: re-rank the Expand work. If privacy is a top-three churn reason, team policy lock (F-9.3) moves ahead of Windows and on-device mode (F-2.6) is pulled forward onto the Stage 5 shortlist; if teammates on Windows is the top request, Windows moves first. |
| G4 | 18 | Which bets get weeks 19 to 24? | Week-4 retention by segment; Revenue per paying user and team seats added; Share of users asking for meeting notes, phone, or on-device mode in interviews; Windows beta: insertion success and week-2 retention; Team pilots: day-14 seat activation on the first pilots started manually in week 15 (day-30 active rate and paid conversion are read at week 22) | Outcome: pick from the bet menu by score for its cost in attention days. Default plan fits Windows public beta (6.5d) and Notetaker beta (12.5d), plus smaller bets that clear their bars (mixed-language at 3.5d if a vendor hits 70% on our clips, local pricing at 1d, Ask at 2d), holding the 9.5d on-device build unless privacy churn pulls it forward. |

Milestones between gates: Mac public launch in week 11, Windows closed beta in week 16, Windows public beta in week 20, next-plan review in week 24.

## 7. Go-to-market by stage

| Stage | Motion | What we do |
|---|---|---|
| 1. Prove the core | Hand-picked | 30 design partners recruited one by one from agent-coding communities. Founder-led onboarding call for each. A shared channel and a weekly call. |
| 2. Closed beta | Invite-only | Waitlist opens with a 20-second demo. 500 invites, three invite codes per user. Ten developer creators get early access. Pricing page live; 14-day trial on. |
| 3. Public launch | Public launch 1 | Product Hunt launch for Mac in week 11, the way the leader launched each platform. Referral programme and weekly share card go live. One changelog post a day in launch week. |
| 4. Expand | Land and expand | Companies with three or more Pro users on one domain get a 30-day team pilot for their sales, support or success team, with a starter snippet pack and an adoption report at day 30. Target: 40% of invited seats active at day 30 (Clay reports about 50%). Windows waitlist, closed beta at week 16. |
| 5. Bets | Launch 2 and experiments | Windows public beta and second Product Hunt launch at week 20. Local pricing test in South Asia. Notetaker beta offered to Pro users first. |

Why this shape: the leader grew mainly by word of mouth, treated each platform as a separate launch (five Product Hunt launches, three at number one), and found referral a small part of early growth [S29], [S30], [S31]. We copy the launch rhythm, keep referral cheap, and put the effort into the thing that produces word of mouth: text that is ready to send.

## 8. Success metrics

| Metric | Why it matters | Gate 1 (week 6) | Gate 2 (week 10) | Week 24 | Reference |
|---|---|---|---|---|---|
| Ready-to-send rate (north star) | Share of dictations sent with no edit. It is what the user feels. | 60% | 70% | 78% | The leader scores 79.4% on its own benchmark [S8] |
| Key release to text, p95 | Slow text sends people back to the keyboard. | 900 ms | 700 ms | 700 ms, p99 under 1.5 s | The leader budgets 700 ms and manages p90 and p99 [S23], [S25] |
| Insertion success, top 12 apps | A dictation that does not land is worse than none. | 97% | 99% | 99.5% | Our own measure |
| First dictation within 10 minutes of install | Permissions are where installs die. | n/a | 70% | 80% | Our own measure |
| Dictations per active user per day | Habit. | 10 | 20 | 40 | The leader reports about 100 [S28] |
| New users still dictating on day 7 | Early retention. | n/a | n/a (measured at gate 3: 35%) | 45% | Assumption until gate 3 |
| Free users paying within 30 days | Revenue. | n/a | n/a (measured at gate 3: 8%) | 10% | The leader reports about 20% [S28] |
| Command Mode undo rate | Trust in a mode that rewrites text. | n/a | Under 25% to open as a beta | Under 20% (beta label comes off) | The leader still ships this mode as an opt-in beta [S3] |
| Team pilot seats active at day 30 | Revenue: the land-and-expand motion. | n/a | n/a | 40%, and half of pilots convert | Clay reports about 50% of its GTM organisation in a one-month pilot [S50] |

All targets are ours and are reset at each gate from what we measured.

## 9. How work gets re-ranked

Every Monday, and formally at each gate, candidate work is scored: 0.30 revenue + 0.30 retention + 0.25 wedge + 0.15 evidence, each from 1 to 5, then compared with its cost in attention days.

Inputs: the week's five user conversations, ready-to-send rate by app and clip type, thumbs-down feedback by app, cancellation reasons, support tags, latency per user.

Rules we commit to now:

- If privacy is a top-three cancellation reason at gate 3, the team data policy (F-9.3) moves ahead of the Windows client and on-device mode (F-2.6) is pulled forward onto the stage 5 shortlist.
- If more than 30% of beta users ask for Windows for a teammate, Windows starts a sprint earlier and capture integrations (F-4.5) wait.
- If early team pilots reach 40% of seats active at day 14 (and confirm at day 30 by week 22), the sales and support profiles and snippet packs get the next quality-loop days ahead of builder features.
- If Command Mode's undo rate is above 25% at gate 2, it stays behind an opt-in flag at launch and its lane goes to the quality loop; the beta label comes off only under 20%.
- If people who need voice retain 10 points better than builders at gate 3 (closed-beta cohort, confirmed week 16 on launch users), hands-free control of the whole app becomes stage 4 work.

### Bet menu for weeks 19 to 24

| Bet | Features | Revenue | Retention | Wedge | Evidence | Score | Attention days | Why |
|---|---|---|---|---|---|---|---|---|
| Windows public beta | F-10.2 | 4 | 3 | 3 | 4 | 3.45 | 6.5 | Unblocks sales and support seats on Windows inside pilot companies. Already under way from stage 4. |
| Notetaker beta on Mac | F-11.1, F-11.2, F-11.3, F-11.4 | 4 | 4 | 2 | 3 | 3.35 | 12.5 | The leader's second product; raises price per seat. Sales teams already record calls (Clay uses a separate notetaker). Same account, dictionary and pipeline. |
| On-device mode for code and confidential work | F-2.6 | 3 | 3 | 4 | 3 | 3.25 | 9.5 | The leader is cloud-only; an open-source offline tool has 40,000 stars; cloud-only is a cited reason for leaving the leader. Costs latency and quality, so it needs interview evidence. |
| iPhone companion | F-12.1 | 3 | 4 | 2 | 3 | 3.05 | 12 | Likely the top interview request. Large and platform-risky, so it competes for the next plan, not this one. |
| Mixed-language dictation | F-3.7 | 2 | 3 | 4 | 2 | 2.80 | 3.5 | Large underserved need in South Asia; quality depends on vendors. |
| Local pricing and student discount | F-7.8 | 3 | 2 | 2 | 4 | 2.60 | 1 | The leader saw a large conversion lift from local pricing in India. |
| Voice replies across coding agents | F-3.9 | 2 | 3 | 2 | 2 | 2.30 | 6.5 | Demoted: the agent tools now ship their own voice input. Only a cross-tool inbox would be ours. |
| Ask | F-4.6 | 2 | 2 | 2 | 2 | 2.00 | 2 | Cheap; the leader's own founders found people use such actions rarely. |

These scores are our starting view, weighed against attention-day cost at gate 4 from interviews, retention by segment and revenue. The default sprint plan pairs Windows public beta (6.5d) and Notetaker beta (12.5d) with smaller bets that fit the remaining lanes (mixed-language at 3.5d only if a vendor clears the 70% bench bar in evaluation.md, local pricing at 1d, Ask at 2d), holding the 9.5d on-device build unless privacy churn demands it.

## 10. Dependencies

| Dependency | Why |
|---|---|
| F-2.2, F-2.3, F-2.4, F-3.1 | The pipeline is a chain: capture (sprint 1), transport and recognition (sprint 2), model cleanup (sprint 3). Rule-based cleanup runs in sprint 2 so the team dictates daily before the cleanup model lands in sprint 3. |
| F-0.4 and F-0.5 before gate 1 | The gate is a set of measurements. Without the metrics pipeline and the test harness there is nothing to decide with. |
| F-8.2 before outside users | Data controls and the no-retention path (sprint 3) ship before the 30 design partners onboard in week 5 and before closed-beta invites open in sprint 4. Retrofitting privacy is slower and loses trust. |
| F-3.3 before F-4.1 and F-5.2 | Command Mode and learning from edits both depend on reading and writing text in other apps reliably. |
| F-8.6 starts before F-3.6 | Core context reading (F-8.6, sprints 3 to 4) begins a sprint ahead of editor file-and-symbol grounding (F-3.6, sprints 4 to 5). |
| F-7.1, F-7.2, F-7.3 before F-9.1 | Team billing extends single-user entitlements. |
| F-9.1, F-9.2, F-9.4 before F-9.6 | A pilot needs seats, a shared dictionary and a report to end on. |
| Shared core before F-10.1 | Windows reuses the Rust core, the gateway and every web surface; only the OS plug-ins are new. |
| F-4.3 and the pipeline before Epic 11 | Meeting notes reuse capture, the dictionary and the account. That is why it is a bet we can afford. |

## 11. What we cut under pressure

In this order. Days are attention days freed.

| Order | Cut | Days freed |
|---|---|---|
| 1 | Ask (F-4.6) and mixed-language (F-3.7) | 5.5 |
| 2 | Notetaker beta (F-11.1 to F-11.4) moves to the next plan | 12.5 |
| 3 | Send to Linear, Notion, Slack (F-4.5): keep copy-to-clipboard | 2 |
| 4 | Bulk import (F-5.4) and audio replay (F-6.2) | 3 |
| 5 | Latency inspector (F-8.5) and fair-use guard (F-7.6) | 1.5 |
| 6 | Windows stays a closed beta past week 24 | 6.5 |

Never cut: the quality gates, the privacy tests, and finishing a dictation that is in progress.

## 12. Risks

| Risk | Evidence | What we do |
|---|---|---|
| Apple's built-in dictation becomes good enough | macOS 27 dictation fixes punctuation and spelling on device [S37] | Compete where the built-in does not: names and symbols, per-app formatting, snippets, commands, memory across devices, agents. Watch the share of churn reasons that say 'built-in is enough' at every gate. |
| Agent-written code ships faster than we can verify it | Industry data: incidents per pull request up 243% and review time up 442% where tests lag [S42] | QA owns a test system, not a test queue. No merge without the golden audio subset and web tests passing. 20% of engineer time is held for rework. Staged rollout stops a bad build at 5%. |
| Coding-agent tools ship their own voice input | Claude Code, Cursor and Antigravity already do [S48], [S49] | Do not build our edge on being the voice of one tool. Be the layer across tools with one vocabulary. Watch share of dictations by app; voice replies to agents was demoted from wedge to a low-scored bet for this reason. |
| Speech vendor price or latency moves against us | List prices differ by 3x between vendors [S44] | Two vendors behind one router from sprint 2; our own clip set decides; contract terms reviewed at gate 2. |
| A privacy incident | The leader had one in early 2026 [S35] | One plain page on what is heard, read and kept; per-app context switch; zero-byte test on every release; team-wide lock. |
| Command Mode damages someone's text | The leader keeps it opt-in after two years [S3] | Preview before replace, undo always, a public undo-rate gate before the beta label comes off. |
| Windows takes more than we planned | The leader needed 5.5 months to follow Mac with Windows [S30] | It starts in sprint 6 on a shared core, with its own test rig. If insertion success is under 97% at week 20 it stays a closed beta (last item in the cut order). |
