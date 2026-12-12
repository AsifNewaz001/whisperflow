# WhisperFlow: system architecture

The diagram is [system-architecture.pdf](./system-architecture.pdf) (page 1: components and request path; page 2: latency budget, failure handling, privacy, cost). This file is the same content in words. Source numbers like [S23] refer to [research.md](./research.md).

It describes the real product, not the prototype. The prototype in this repository is frontend-only and mocks everything below.

## 1. What the system has to do

1. Hold a key, speak, and have polished text appear at the cursor in any app.
2. Do it in under 700 ms from key release at p95, and keep the slowest 1% of requests in view. This is the category leader's published bar; its CTO says "we don't care at all about p50" [S23], [S25].
3. Get the user's own words right: names, product terms, code symbols.
4. Be plain about what is heard, read and kept, and prove it.
5. Be buildable and operable by four engineers and one QA.

## 2. Design decisions

| Decision | Why |
|---|---|
| Buy speech recognition from two vendors behind our own router | The leader ran several bought recognisers on every dictation for two years before training its own model [S24]. Two vendors give failover and price leverage. Our held-out Dictation Bench test set (600 clips at gate 1, with a 200-clip smoke subset on every pipeline pull request; see [evaluation.md](./evaluation.md)) decides which is primary. |
| Small native client (Tauri 2, Rust core, Swift plug-ins), not a browser shell | The incumbent is reported at about 800 MB of memory [S35]. Footprint is a reason people leave. The same core carries to Windows. |
| Stream audio while the user speaks | Most of the recognition is done before the key is released, so only the tail is waited for. |
| A small fast language model for cleanup, with a 250 ms limit and a rule-based fallback | The leader's cleanup model must produce 100+ tokens in under 250 ms [S25]. If ours is late, text still lands. |
| Insert by paste with clipboard restore; direct insertion only where proven per app | Paste works in nearly every app. Insertion on non-QWERTY layouts is a known issue in the live product [S10], so the inserter is layout-aware. |
| Cloud processing only for now | Same as the leader ("transcription always occurs on the cloud" [S9]). On-device speech is sized for later. |
| Edit detection happens on the device | The north-star metric needs to know whether text was edited, not what it said. |
| Managed sign-in and hosted checkout | Nothing there differentiates us. |

## 3. Components

### Client (macOS first, Windows on the same core)

| Component | What it does |
|---|---|
| Hotkey and indicator | Hold Fn to dictate; Fn+Space for hands-free; Fn+Ctrl for Command Mode; Fn+Shift for Quick Capture. All rebindable. Double-tap is avoided because macOS uses it for its own dictation. The indicator floats without taking focus. |
| Audio capture | 16 kHz mono. Starts within 50 ms of key press with a short pre-roll so the first word is kept ("missing first words" is a listed issue in the live product [S10]). On-device voice detection trims silence and reports "no speech". Opus frames of 20 ms. |
| Context reader | The app in front picks the formatting profile. A small amount of text around the cursor is read through the Accessibility API for names and capitalisation; there is an off switch per app. Password fields and listed apps are never read. No screenshots. |
| Inserter | Saves the clipboard, pastes, restores the clipboard. Per-app method table. Re-insert of the last dictation by shortcut. |
| Edit watcher | After text lands, checks on the device whether the user changed it. Sends yes or no and the size of the edit. Proposes dictionary entries from corrections. |
| Local store | SQLite for history, a copy of the dictionary, and settings. Session token in the Keychain. |
| Web app | Next.js. History, dictionary, snippets, teams, billing, and a try-it page that needs no install. |

### Edge and accounts

| Component | What it does |
|---|---|
| Sign-in | Managed identity provider (Google, GitHub, email link). Short-lived signed token with user, team, plan and data policy. |
| Realtime gateway | One WebSocket per client, kept warm between dictations. Receives audio during speech. Buffers and resumes across a network blip. Two regions at launch. |
| Entitlements and allowance | Plan and weekly word count are checked when a dictation starts. A dictation that starts under the cap always completes. |
| Data policy check | Reads the user's and team's choices once per session. In no-retention mode content is processed in memory and never written by us, and vendors are called under zero-retention terms. |
| API | Dictionary, snippets, history sync, teams, billing webhooks. |
| Feature flags | A kill switch for each mode and each vendor. |

### Voice and language pipeline

| Component | What it does |
|---|---|
| Speech recognition router | Vendor A (streaming) is primary. Vendor B takes over on error or slow response inside the same dictation. The user's dictionary terms are passed as hints. |
| Context assembler | Dictionary, snippets, style, app profile, nearby text. Loaded on key-down so it is ready before speech ends. |
| Cleanup model | Removes fillers, resolves spoken corrections, punctuates, formats for the app. It may remove and reorder; it never adds content. |
| Command model | A larger model for Command Mode and Ask. Output goes to a preview, never straight over the user's text. |
| Notes pipeline (bet, weeks 19 to 24) | Computer audio plus microphone with no bot, batch transcription with speakers, then summary, decisions and actions. A read-only connector exposes notes to AI tools. |

### Data and third parties

| Store or service | Holds | Content or metadata |
|---|---|---|
| Postgres | Accounts, teams, plans, dictionary, snippets. History text only if cloud history is on. | Content |
| Object storage | Audio only if cloud storage is on. Deleted after 14 days. | Content |
| Redis | Weekly word counts, sessions, rate limits, vendor health. | Metadata |
| Metrics store | Stage timings, the ready-to-send flag, funnel events. | Metadata |
| Speech vendors and model hosts | Audio and text in transit, under zero-retention and no-training terms. | Content |
| Stripe | Checkout, customer portal, invoices. | Metadata |
| Error tracking, email, status page | Operational data. | Metadata |

## 4. Request path for one dictation

1. **Key down.** The indicator shows. The socket is already open.
2. **Capture.** Audio with pre-roll; silence trimmed on the device.
3. **Context.** App identifier and nearby text, unless blocked.
4. **Stream.** Frames go to the gateway while the user speaks.
5. **Recognise.** Partial text builds during speech; the final text arrives after key up.
6. **Assemble.** Dictionary, snippets and style are attached.
7. **Clean up.** The model returns polished text, or rules do if the model is late.
8. **Insert.** Text lands at the cursor; the clipboard is restored.
9. **Learn.** The device notes whether the text was edited and suggests dictionary entries.

## 5. Latency budget

Key release to text at the cursor, p95 = 700 ms. p99 is tracked per user.

| Stage | Budget |
|---|---|
| Last audio frame and network to the gateway | 120 ms |
| Speech recognition final result | 200 ms |
| Cleanup model, up to 100 tokens | 250 ms |
| Return and insert | 80 ms |
| Spare | 50 ms |
| **Total** | **700 ms** |

These are targets, not measurements. Every stage is timed on every dictation from sprint 2. The gate-1 bar is 900 ms and the launch bar is 700 ms. If a user's last five dictations exceed one second, the indicator says the service is slow.

## 6. Failure handling

| Failure | How we notice | What the user gets |
|---|---|---|
| Speech vendor slow or down | Error, or no partial text within 400 ms | The router switches vendor inside the same dictation. |
| Cleanup model slow | No result in 250 ms | Rule-based cleanup. Text still lands on time. |
| Insert blocked by the app | The paste did not change the field | Text stays on the clipboard with a notice; one shortcut re-inserts. The app is logged for the per-app table. |
| Network drops mid-dictation | Socket closed | Audio is kept on the device, retried for 60 seconds, and can be retried from history. |
| Free allowance reached mid-dictation | Count passes the cap | The dictation completes and inserts. The upgrade screen follows. |
| Microphone lost or silent | Level stays at zero while the key is held | The indicator says so and offers the built-in microphone. |
| Bad release | Crash or error rate above threshold at 5% rollout | Rollout stops; one command rolls back. |

## 7. Privacy

Defaults follow the live product, as decided in the prompt log: context reading is on with a per-app switch, and the "help improve" choice is shown at first run.

| Question | Answer |
|---|---|
| What do you hear? | Audio only while the key is held or hands-free is on. It is discarded after transcription unless cloud storage is on. |
| What do you read? | The app's name and a small amount of text around the cursor. Off switch per app. Never password fields. Never screenshots. |
| What do you keep? | History on the device by default. Cloud history and audio only if switched on; audio is deleted after 14 days. |
| Is it used for training? | Only with the user's agreement. The choice is shown at first run, pre-selected with one click to decline, and can be changed at any time. Team admins can lock it off for every seat. About a quarter of the leader's users opt in [S29]. |
| How is it proven? | An automated test dictates in no-retention mode and checks that zero bytes of content reached Postgres, object storage or logs. It runs on every release. |

Why this much care: the leader had a public privacy backlash in early 2026 over what the app reads [S35]. Trust is cheaper to keep than to win back.

## 8. Cost of serving one heavy Pro user for a month

A model, not a measurement. Unit prices are list prices from mid-2026 [S44] or stated assumptions.

| Line | Basis | Low | High |
|---|---|---|---|
| Speech recognition | 100 dictations a day [S28] x 12 seconds (assumption) x 22 days = 440 minutes, at $0.0025 to $0.0077 a minute | $1.10 | $3.39 |
| Cleanup model | 2,200 calls x 700 tokens in and 90 out, at $0.10 and $0.40 per million tokens (assumption) | $0.23 | $0.23 |
| Command Mode | 100 commands x 1,500 tokens in and 300 out, at $1 and $5 per million (assumption) | $0.30 | $0.30 |
| Gateway, database, storage | Assumption | $0.40 | $0.40 |
| Card fees | 2.9% + $0.30 on $15 | $0.74 | $0.74 |
| **Total** | | **$2.77** | **$5.06** |
| **Gross margin on $15** | | **82%** | **66%** |

The speech vendor's price per minute decides the margin. That is the business reason for the router and for owning the test set. A free user who uses the full 2,000 words a week speaks about 58 minutes a month and costs $0.18 to $0.48. Every assumption in this table is replaced with measured numbers at gate 1.

## 9. What this document does not claim

- No latency or cost number here has been measured. They are budgets and models.
- Vendors are not named because the choice is made by our own test set, not by this document.
- The Windows client, the notes pipeline and an on-device mode are planned or on the bet menu, not designed in detail.
