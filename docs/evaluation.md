# WhisperFlow: how we measure quality

Every quality decision runs through one test set, scored the same way for every system: which speech vendor is primary, whether we launch, whether Command Mode loses its beta label. The rule is the same for all of them: same clips, same parser, same scorer, every system, every release. Source numbers like [S8] refer to [research.md](./research.md).

No results are reported here yet. This is the method, so that when there are numbers they mean something.

## 1. The test set: Dictation Bench

- **Size:** 600 clips at gate 1 (week 6), growing to 1,500 by week 24.
- **Where clips come from:** design partners who opt in (each clip reviewed for private content before it is kept), recordings by the team, and scripted clips for cases that are rare in real use.
- **Split:** 70% held-out test, 30% development. Prompts and rules are tuned only on the development split. The test split is never shown to the people or agents tuning the pipeline.
- **Each clip carries:** the audio, the app it was spoken into, the dictionary and snippets in effect, the style setting, and a reference text: what the speaker would have sent. Two people write references independently; a third settles disagreements.
- **Labelling cost:** about 60 person-hours for the first 600 clips (two references each, about three minutes per reference). Contracted, not engineer time.

| Category | Share | Example | What it catches |
|---|---|---|---|
| Plain dictation | 15% | "the deploy is done, everything looks fine" | Punctuation and casing basics |
| Fillers and hesitations | 10% | "um so uh the release notes are in the doc" | Removing noise without removing meaning |
| Changes of mind | 15% | "after lunch, no wait, after the standup" | Keeping only the final intent |
| Names and product terms | 15% | "call with north wind about single sign on" | The words people correct most |
| Code identifiers and file names | 10% | "add a test in checkout dot spec dot ts" | Builder accuracy |
| Snippets | 5% | "thanks for waiting, refund timing" | Triggers fire when meant, not otherwise |
| Lists and structure | 5% | "three things: first..., second..., third..." | Formatting without spoken commands |
| Same speech, different apps | 10% | One recap into Slack, Gmail, Zendesk, Salesforce, Cursor | App-aware formatting |
| Accents | 10% | South Asian, European, African and East Asian English | Fairness across speakers |
| Hard audio | 5% | Whispering, a noisy room, a Bluetooth headset | Real conditions |
| Mixed language | 5% | Hindi-English and Bangla-English in one sentence | The mixed-language bet |

## 2. Metrics

Each metric has one definition, written before any system is scored.

| Metric | Definition | Why |
|---|---|---|
| **Ready to send, strict** | Output equals the reference after normalising only whitespace and quote characters. No partial credit. | The offline twin of the north-star metric. Hard to game. |
| **Ready to send, judged** | Blind reviewers (or a judge model, calibrated against reviewers on 200 clips and re-checked monthly) mark whether they would send the output as is. | Strict match punishes harmless differences, such as a comma. |
| **Entity accuracy** | Share of names, dictionary terms, numbers and identifiers that are exactly right. | What users fix most. The leader reports 41% on its hardest terms before its newest model and 69% after [S5]. |
| **Change of mind resolved** | On change-of-mind clips, share where only the final version survives and nothing retracted leaks through. | The moment that makes people stay. |
| **Added content** | Share of outputs containing any word or claim the speaker did not say. Greetings and sign-offs that the user's style calls for are excluded. | Must stay near zero. A cleanup model that invents is worse than no cleanup. |
| **Latency, p95 and p99** | Key release to text at the cursor, measured on the client, split by stage. | The 700 ms budget (docs/system-architecture.md). |
| **Cost per 1,000 dictations** | Vendor and model cost on the test set. | Margin. |

## 3. Systems compared

All run through the same harness, on the same Macs, against the same references.

1. Our pipeline with speech vendor A, and with vendor B.
2. Each candidate cleanup model, with each vendor.
3. Vendor transcripts with no cleanup: the floor.
4. macOS built-in dictation, driven by the test harness on a test Mac.
5. The category leader's app, driven the same way, for internal comparison only.

**How a result is reported:** one chart of strict ready-to-send for every system, with the clip count, the date, the harness version and the judging method under it. Numbers we measure ourselves are labelled as ours; the leader's 79.4% ready-to-send rate is also self-measured [S8], and a fair comparison says so.

## 4. When it runs

| When | What runs | Blocks the change if |
|---|---|---|
| Every pull request that touches the pipeline | 200-clip smoke set | Strict ready-to-send drops by more than 1 point, or added content rises above 0.5% |
| Nightly | Full test split | Results go to the quality dashboard; no block |
| Before each gate | Full test split plus a judged pass on 300 clips | The gate's bar is missed |
| Monthly | Offline versus online comparison (below) | Not a block; refreshes the test set |

**Online twin.** In the product, the on-device edit watcher measures the real ready-to-send rate: the share of dictations sent with no edit. Every month we compare it with the offline score for the same app and category. If they drift apart by more than 10 points, the test set no longer looks like real use, and it is refreshed from opt-in clips.

## 5. Decisions it drives

| Decision | Rule |
|---|---|
| Which speech vendor is primary | Highest judged ready-to-send with p95 at or under 700 ms; a tie goes to the cheaper one |
| A cleanup model or prompt change ships | No category gets worse by more than 2 points, and added content stays at or under 0.5% |
| Command Mode loses its beta label | Online undo rate under 20%, and 85% or more judged correct on 150 command clips |
| Gate 1 and gate 2 | The bars in [roadmap.md](./roadmap.md) |
| Mixed-language dictation gets built | A vendor reaches 70% judged ready-to-send on the mixed-language set |
| The quality loop's next target | The lowest-scoring app and category from last week's nightly runs |

## 6. What we will not claim

- No number goes on the website without the clip count, the method and the date beside it.
- Offline scores are not user outcomes. The number we manage is the online ready-to-send rate; the bench exists to predict it and to stop regressions before users see them.
- A higher score on a set we built ourselves is a claim about that set. Where an independent benchmark exists, we report against it too.

## 7. Where it sits in the plan

- The harness and the first clips are feature F-0.5, built in sprints 1 and 2 and owned by QA.
- The nightly run and the per-change smoke set are part of CI (F-0.6).
- The quality loop (from sprint 4) spends its days on whatever the bench ranks worst.
