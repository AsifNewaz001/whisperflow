# WhisperFlow: feature list

Generated from `scripts/plan.py` by `scripts/build_docs.py`. Edit the data, not this file. The PDF next to it is built from the same data.

## How to read this

- **Stage** says when a feature ships. Stages end in a gate (see [roadmap.md](./roadmap.md)); what follows a gate can be re-ranked by what users told us.
- **Estimate** is in attention days: the design, review and verification time a person must spend. The team works with coding agents, so typing the code is not the cost. The older hand-written estimate is shown beside it so the assumption is visible.
- **Class** is the kind of work, which sets how much agents take off the engineer:

| Class | Kind of work | Attention days per hand-written day | Why |
|---|---|---|---|
| A | web and glue | 0.35 | Agents write and test most of it; people review |
| B | pipeline and prompts | 0.55 | Agents build it; people judge output quality on real audio |
| C | OS and audio | 0.8 | Has to be verified on real machines, apps and microphones |

These three factors are assumptions. They are recalibrated after sprint 1 against what actually merged. Evidence for the direction is in [research.md](./research.md), section 7.

## Summary

| Stage | Weeks | Outcome | Epics with features in it | Features | Hand-written days | Attention days | Capacity | QA days |
|---|---|---|---|---|---|---|---|---|
| 1. Prove the core | 1 to 6 | 30 design partners dictate daily on Mac | 0, 1, 2, 3, 5, 6, 8 | 23 | 101 | 61.5 | 78 | 28.5 |
| 2. Closed beta | 7 to 10 | All three modes with 500 invited users; billing on | 0, 1, 2, 3, 4, 5, 6, 7, 8 | 20 | 87 | 43 | 52 | 24 |
| 3. Public launch | 11 to 12 | Mac public launch in week 11, then follow-through | 0, 1, 3, 5, 6, 7 | 10 | 35.5 | 17.5 | 26 | 8.5 |
| 4. Expand | 13 to 18 | Team pilots with sales and support, Windows closed beta | 3, 4, 5, 6, 7, 8, 9, 10 | 16 | 72 | 36.5 | 78 | 15.5 |
| 5. Bets | 19 to 24 | Windows public beta, then bets chosen at gate 4 | 3, 4, 7, 11 | 7 | 34 | 19 | 78 | 9.5 |
| Quality loop (no feature ID) | 7 to 24 | Fix the lowest-scoring apps and clip types every sprint |  |  |  | 40.5 |  |  |
| **Total planned** | 1 to 24 |  | 0 to 11 | **76** | **329.5** | **218** | **312** | **86 of 90** |

Capacity is 4 engineers x 5 days x 24 weeks = 480 days, less 15% for user calls, support and releases and 20% for rework and surprises, leaving 312 to plan. Features take 177.5 and the standing quality loop 40.5, 218 in all. The remaining 94 days are deliberately unassigned: they go wherever each gate says they should.

## Epic 0: Foundations

The parts a user never asks for and every release depends on.

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-0.1 | Desktop app shell | Menu-bar app for macOS 14+ (Tauri 2 core with Swift plug-ins). Launch at login, single instance, quits cleanly. Idle memory under 150 MB and idle CPU under 1% are release checks. | All | 1. Prove the core | C | 6 | 5 | 1 |
| F-0.2 | Signing, notarisation and auto-update | Signed and notarised builds. Background update with staged rollout (5%, 25%, 100%) and one-click rollback. A broken build never reaches more than 5% of users. | All | 1. Prove the core | C | 4 | 3 | 1 |
| F-0.3 | Feature flags and remote config | Per-user and per-cohort flags with a kill switch for each mode and each vendor. Flag changes apply without an app update within 60 seconds. | All | 1. Prove the core | A | 2 | 0.5 | 0.5 |
| F-0.4 | Metrics pipeline | Stage timings for every dictation (capture, network, recognition, cleanup, insert), the ready-to-send flag, and funnel events. Respects the user's data choices. Dashboards for p95 and p99 latency per user. | All | 1. Prove the core | B | 5 | 3 | 1 |
| F-0.5 | Golden audio and app-matrix test harness | 200 recorded clips with expected text (accents, fillers, corrections, jargon, whisper, noise) scored on every build, plus an automated run that dictates into the top 12 Mac apps on real machines and checks what landed. Owned by QA. | Team | 1. Prove the core | C | 6 | 5 | 6 |
| F-0.6 | CI, environments, crash and error reporting | Preview, staging and production. Every pull request runs unit tests, the golden audio subset and agent-written web tests. Crash-free session rate is tracked per build. | Team | 1. Prove the core | A | 3 | 1 | 0.5 |
| F-0.7 | In-app feedback on a dictation | Thumbs up or down on any dictation with an optional note. With consent, attaches the audio and both transcripts. Lands in the weekly review queue tagged by app. | All | 2. Closed beta | A | 3 | 1 | 0.5 |
| F-0.8 | Status banner and slow-dictation notice | If a vendor is degraded or the user's last five dictations were slow, the indicator says so and links to status. Clears itself on recovery. | All | 3. Public launch | A | 1.5 | 0.5 | 0.5 |
| F-0.9 | Support console | Internal page to look up an account's plan, allowance, flags, app version and recent error codes. No access to audio or transcripts. | Team | 2. Closed beta | A | 3 | 1 | 0.5 |
| F-0.10 | Website, pricing page, download and help centre | Landing page with a 20-second demo, pricing, download, changelog and 15 help articles covering setup, permissions and privacy. | All | 2. Closed beta | A | 6 | 2 | 0.5 |

## Epic 1: Sign-in and onboarding

From download to a first good dictation in under two minutes.

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-1.1 | Sign-in | Google, GitHub or email link. The desktop app signs in through the browser and returns by deep link; the session lives in the Keychain. Works again after 72 hours offline. | All | 1. Prove the core | A | 3 | 1 | 0.5 |
| F-1.2 | Permissions wizard | Walks through Microphone and Accessibility with a live check that advances as soon as each is granted. If a permission is later revoked, the indicator explains and reopens the right settings pane. | All | 1. Prove the core | C | 4 | 3 | 0.5 |
| F-1.3 | Hotkey setup and conflict check | Default: hold Fn to dictate. Detects that macOS has Fn set to emoji or input switching and shows the one setting to change. Detects clashes with Raycast and Spotlight. Every shortcut can be rebound. | All | 1. Prove the core | C | 3 | 2.5 | 1 |
| F-1.4 | First-dictation practice | Asks the user to say a messy sentence with a correction in it, shows before and after, and their speaking speed against a 45 words-a-minute typing baseline. | All | 2. Closed beta | A | 3 | 1 | 1 |
| F-1.5 | Role and stack starter vocabulary | Pick a role (building with AI, product, sales, support, general). Loads about 50 terms for that role into the dictionary, all removable. | Builders, GTM teams | 3. Public launch | A | 3 | 1 | 0.5 |
| F-1.6 | Microphone check and Bluetooth guard | Input level meter in onboarding and settings. Warns when a Bluetooth headset has dropped to call-quality audio or when the input is silent, and offers the built-in microphone. | All | 3. Public launch | C | 3 | 2.5 | 1.5 |
| F-1.7 | Waitlist, invites and cohorts | Waitlist with role and operating system, invite codes, three invites per beta user, and cohort tags that drive flags and metrics. | All | 1. Prove the core | A | 2 | 0.5 | 0.5 |
| F-1.8 | Try it in the browser | A page where a visitor can dictate with their own microphone or play a sample and see raw and cleaned text, with no install and no account. Four tasks: prompt an agent, message a friend, make a list, draft an email. | All | 2. Closed beta | A | 3 | 1 | 0.5 |

## Epic 2: Voice capture and pipeline

Hold a key, speak, and have nothing lost on the way to the cloud.

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-2.1 | Recording indicator | Small floating pill that shows listening, working, done and error states with a live level meter. Never takes focus from the app being typed into. Position is adjustable. | All | 1. Prove the core | C | 5 | 4 | 0.5 |
| F-2.2 | Audio capture, pre-roll and silence trimming | 16 kHz capture that starts within 50 ms of the key press. A short pre-roll buffer means the first word is never clipped (a known issue in the live product). On-device voice detection trims silence and reports 'no speech'. | All | 1. Prove the core | C | 6 | 5 | 1.5 |
| F-2.3 | Streaming transport | Audio streams to our gateway while the user is still speaking, over a connection kept warm between dictations. On a network blip it buffers up to 30 seconds locally and resumes without losing audio. | All | 1. Prove the core | B | 6 | 3.5 | 2 |
| F-2.4 | Speech recognition router | One interface over two speech vendors. Routes by health and latency, fails over inside a dictation, and passes the user's dictionary terms as hints. Vendors can be swapped by flag. | All | 1. Prove the core | B | 5 | 3 | 1.5 |
| F-2.5 | Web workspace | Signed-in web app for history, dictionary, snippets, settings and billing. Same components as the desktop settings window. | All | 1. Prove the core | A | 5 | 2 | 1.5 |
| F-2.7 | Dictation controls | Hold to talk; Fn+Space locks hands-free until pressed again; Esc cancels and inserts nothing; a warning at 5 minutes and a hard stop at 6; language picker with up to three preferred languages. | All, people who need voice | 1. Prove the core | B | 4 | 2 | 0.5 |
| F-2.8 | Failure handling | Clear states for: no speech, microphone lost mid-dictation, offline, service slow. Captured audio is kept and retried for 60 seconds; if it still fails the user can retry from history. Nothing spoken is silently dropped. | All | 2. Closed beta | B | 4 | 2 | 2 |

## Epic 3: Output, formatting and editing

Text that is ready to send in the app it is going to.

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-3.1 | Cleanup | Removes fillers, resolves spoken corrections ('Tuesday, no, Wednesday'), adds punctuation and formats numbers. It may remove and reorder but never adds content. If the model is slow it falls back to rule-based cleanup rather than making the user wait. | All | 1. Prove the core | B | 6 | 3.5 | 2 |
| F-3.2 | App-aware formatting | Knows the app in front (editor, chat, email, issue tracker, documents) and formats for it: code identifiers in backticks in an editor, short lines in chat, greeting and sign-off in email. | Builders, GTM teams | 2. Closed beta | B | 5 | 3 | 2 |
| F-3.3 | Text insertion | Inserts at the cursor in any app. Saves the clipboard, pastes, restores the clipboard. Works on non-QWERTY layouts (a known issue in the live product). A per-app table picks the method that works. A shortcut re-inserts the last dictation. Target: 99% success on the top 12 apps. | All | 1. Prove the core | C | 7 | 5.5 | 3 |
| F-3.4 | Review and restyle | In history and the web workspace: see raw and cleaned text side by side, edit, and restyle with presets (concise, email, bullets, technical, casual). | All | 3. Public launch | A | 5 | 2 | 1.5 |
| F-3.5 | Spoken structure | Turns 'three things: first..., second..., third...' into a numbered list and long dictations into paragraphs, without the user saying 'new line'. | All | 1. Prove the core | B | 3 | 1.5 | 0.5 |
| F-3.6 | Editor context for builders | In Cursor, VS Code and Windsurf: spoken file names become file tags and spoken identifiers take the casing used in the open files. In terminals (Claude Code, Codex): plain text, no auto-submit. | Builders | 2. Closed beta | C | 8 | 6.5 | 2 |
| F-3.10 | Sales and support app profiles | Formatting profiles for Gmail and Superhuman replies, Salesforce and HubSpot notes, Zendesk and Intercom tickets, and LinkedIn messages: greeting and sign-off where expected, no markdown where the app shows it raw, CRM notes as short labelled lines. | GTM teams | 4. Expand | B | 4 | 2 | 1 |
| F-3.7 | Mixed-language dictation | Speak in two languages in one sentence (Hindi-English, Bangla-English, Spanish-English) and get the intended output language. Bet: depends on vendor quality measured on our own clips. | Multilingual | 5. Bets | B | 6 | 3.5 | 2 |
| F-3.8 | Styles | Tone per kind of app: formal, casual or very casual for email, work chat and personal messages. Shown with a live example before saving. | All | 3. Public launch | B | 4 | 2 | 1 |
| F-3.9 | Voice replies to coding agents | When several coding agents are running, hear which one needs you and answer by voice from any app. Sized, not planned: Claude Code, Cursor and Antigravity now ship their own voice input, so this is only worth building as a cross-tool inbox, and only if interviews show people running three or more agents at once. | Builders | Not in 24 weeks | C | 8 | 6.5 | 2 |

## Epic 4: Commands and Quick Capture

Edit by voice, and capture a thought with no cursor.

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-4.1 | Command Mode | Select text, hold Fn+Ctrl and say what to do: shorten, fix tone, turn into bullets, translate. Labelled beta until fewer than 1 in 5 commands is undone. Needs Pro or a trial. | Builders, GTM teams | 2. Closed beta | B | 8 | 4.5 | 2.5 |
| F-4.2 | Command preview, accept and undo | Shows the change before it replaces the selection: accept with Tab, reject with Esc, undo after. A command never destroys text without a way back. | All | 2. Closed beta | A | 4 | 1.5 | 1.5 |
| F-4.3 | Quick Capture | Fn+Shift from anywhere, with or without a cursor, records a thought into the scratchpad with a title and time. Syncs across devices. | Builders, people who need voice | 2. Closed beta | B | 5 | 3 | 0.5 |
| F-4.4 | Capture tags and action items | Each capture is tagged (to-do, idea, recap, follow-up) and any tasks and dates are pulled out as checkboxes. | Builders, GTM teams | 4. Expand | B | 3 | 1.5 | 1 |
| F-4.5 | Send a capture to Linear, Notion or Slack | One click or the spoken ending 'send to Linear' creates the issue, page or message with the capture filled in. Each tool connects once, at the first send. A connected calendar titles each capture with the meeting it was taken in. | Builders | 4. Expand | A | 6 | 2 | 2 |
| F-4.6 | Ask | Hold the command key with nothing selected and ask a question; the answer shows in a small panel and is not inserted. | All | 5. Bets | B | 4 | 2 | 0.5 |

## Epic 5: Personalisation

It gets your words right, and stays right.

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-5.1 | Personal dictionary | Add words, names and acronyms with optional 'sounds like' hints. Entries are passed to speech recognition and to cleanup. Syncs across devices. | All | 1. Prove the core | A | 4 | 1.5 | 1 |
| F-5.2 | Learns from your edits | If you fix a word right after a dictation, the fix is detected on the device and added to your dictionary, with a small notice and an undo. Rule from the live product: never correct the same thing twice. Can be turned off. | All | 3. Public launch | C | 7 | 5.5 | 0.5 |
| F-5.3 | Snippets | Say a trigger phrase to insert saved text, with variables for date and clipboard. Triggers must be at least two words to avoid misfires. | GTM teams, builders | 2. Closed beta | A | 4 | 1.5 | 1.5 |
| F-5.4 | Bulk import | Import a CSV glossary, or point at a repository to pull component and package names into the dictionary, with a preview before saving. | Builders, teams | 4. Expand | A | 3 | 1 | 0.5 |
| F-5.6 | Starter snippet packs for sales and support | One-click packs a team admin can load: after-demo follow-up, calendar link, pricing summary, refund timing, password reset, bug acknowledgement. Edited per team before publishing. | GTM teams | 4. Expand | A | 2 | 0.5 | 0.5 |
| F-5.5 | Custom rules per app | A plain-language rule for one app, for example 'in Linear, write a user story and acceptance criteria'. | Builders | 4. Expand | B | 3 | 1.5 | 0.5 |

## Epic 6: History and personal stats

A safety net when a paste fails, and proof of value.

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-6.1 | History | Every dictation with app, time and word count. Copy, delete, re-insert. Stored on the device by default; cloud sync is a setting. | All | 1. Prove the core | A | 4 | 1.5 | 1 |
| F-6.2 | Audio replay | Replay the original audio for the last 14 days when cloud storage is on, next to raw and cleaned text. | All | 4. Expand | B | 4 | 2 | 0.5 |
| F-6.3 | Search, filter and export | Search history, filter by app, mode and date, export to Markdown or CSV. | All | 3. Public launch | A | 3 | 1 | 1 |
| F-6.4 | Personal stats and weekly share card | Words dictated, speaking speed, time saved and streak, with a weekly card the user can share. Time saved uses the typing speed measured in onboarding. | All | 3. Public launch | A | 4 | 1.5 | 0.5 |
| F-6.5 | History retention | Keep history, delete after 24 hours, or never save. Applies on the device and in the cloud. | All | 2. Closed beta | A | 2 | 0.5 | 0.5 |

## Epic 7: Usage limits and billing

A free plan that builds the habit and a clean path to paying.

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-7.1 | Weekly allowance and meter | Free plan: 2,000 words a week on desktop, reset Monday 00:00 in the user's time zone. Meter in the app turns amber at 85%. | Free users | 2. Closed beta | A | 4 | 1.5 | 1.5 |
| F-7.2 | Finish the sentence, then ask | A dictation that starts under the cap always completes and inserts, even if it ends over. Only then does the upgrade screen appear, with the user's own words and time saved. | Free users | 2. Closed beta | A | 3 | 1 | 1.5 |
| F-7.3 | Trial, checkout and entitlements | 14-day Pro trial with no card. Hosted checkout for Pro ($15 monthly, $144 yearly) and Team ($24 or $20 a seat). Plan changes reach the app within 5 seconds. Webhooks are idempotent. | All paid | 2. Closed beta | A | 5 | 2 | 2 |
| F-7.4 | Invoices, promo codes and referral | Invoices with company and tax details, promo codes, and a referral link: the friend gets 30 days of Pro and the referrer a free month once the friend dictates 2,000 words. | All paid | 2. Closed beta | A | 5 | 2 | 0.5 |
| F-7.5 | Cancel, pause and reasons | One-question exit survey. Offers a 30-day pause, or the matching fix for the reason given (privacy settings, a discount, help with accuracy). | Paid users | 3. Public launch | A | 3 | 1 | 0.5 |
| F-7.6 | Fair-use guard | Flags accounts that stream audio continuously (for example, a podcast piped in) and rate-limits them after a warning. | Paid users | 4. Expand | B | 2 | 1 | 0.5 |
| F-7.7 | Failed-payment recovery | Three reminder emails over 10 days, a 3-day grace period, then a downgrade to Free with data intact. | Paid users | 3. Public launch | A | 2 | 0.5 | 1 |
| F-7.8 | Local pricing and student discount | Price by country for a test group in South Asia, and 50% off with a verified student email. | Multilingual, students | 5. Bets | A | 3 | 1 | 0.5 |

## Epic 8: Settings and privacy

Plain answers to: what do you hear, read and keep?

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-8.1 | Settings | Input device, shortcuts, indicator position, launch at login, sounds. | All | 1. Prove the core | A | 3 | 1 | 0.5 |
| F-8.2 | Data controls | Audio is discarded after transcription unless cloud storage is on. One page states what is heard, read, stored and shared. A 'help improve WhisperFlow' choice is shown at first run (pre-selected, one click to decline, as in the live product) and can be changed at any time. No-retention mode keeps nothing on our servers and uses vendors under zero-retention terms; a test proves zero bytes are stored. | All | 1. Prove the core | B | 5 | 3 | 0.5 |
| F-8.3 | Sensitive fields and apps | Never listens or reads context in password fields. Built-in list of password managers and banking sites, editable by the user. | All | 2. Closed beta | C | 4 | 3 | 1.5 |
| F-8.4 | Export and delete my data | Download everything as a ZIP, or delete the account and all data within 24 hours with an emailed receipt. | All | 2. Closed beta | A | 3 | 1 | 1 |
| F-8.5 | Latency inspector | Per-dictation timings for each stage, and a 'copy diagnostics' button for support. | Builders | 4. Expand | A | 2 | 0.5 | 0.5 |
| F-8.6 | Context awareness | Reads the app name and a small amount of text around the cursor to get names and capitalisation right. On by default, explained at first run, with an off switch per app. Never takes screenshots. | All | 2. Closed beta | C | 5 | 4 | 0.5 |

## Epic 9: Teams and sharing

One vocabulary, one invoice, one policy.

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-9.1 | Team workspace and seat billing | Create a team, invite by email or company domain, roles for owner, admin and member, seats added and removed with proration on one invoice. | Teams | 4. Expand | A | 8 | 3 | 2.5 |
| F-9.2 | Shared dictionary and snippets | Team words and snippets reach every member within a minute. Personal entries win when they conflict. | Teams | 4. Expand | A | 5 | 2 | 0.5 |
| F-9.3 | Team data policy | An admin can lock training off and no-retention on for every seat, and require sign-in with the company Google domain. | Team admins | 4. Expand | A | 4 | 1.5 | 0.5 |
| F-9.4 | Team adoption and time-saved report | Active seats, dictations per seat, words dictated and time saved, by week and by app. Exportable as the end-of-pilot report. No transcripts, ever. | Team admins | 4. Expand | A | 3 | 1 | 0.5 |
| F-9.6 | 30-day team pilot | A team lead starts a 30-day pilot for up to 25 seats with no card. Day-1 setup: invite, shared dictionary seeded from the company website, a starter snippet pack. Reminders to seats that have not dictated by day 3. The adoption report is emailed to the lead at day 30 with a one-click conversion to the team plan. | GTM teams | 4. Expand | A | 3 | 1 | 1 |

## Epic 10: Windows

The second platform and the second launch.

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-10.1 | Windows client: shell, hotkeys and insertion | Windows 11 app on the same core: global hotkey, indicator, insertion by paste with clipboard restore, top 12 Windows apps in the test matrix. Closed beta at week 16. | GTM teams, builders | 4. Expand | C | 12 | 9.5 | 0.5 |
| F-10.2 | Windows client: audio, installer and updates | Audio capture, signed installer, auto-update and crash reporting on Windows. Public beta and second launch at week 20. | GTM teams, builders | 4. Expand | C | 8 | 6.5 | 3 |

## Epic 11: Notetaker (gated bet)

Conversations into notes, for people who already dictate with us.

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-11.1 | Meeting capture without a bot | Records the computer's audio and the microphone during a call on Mac. One button to start, a reminder to tell participants, and an automatic stop when the call ends. | Existing Pro users | 5. Bets | C | 8 | 6.5 | 3 |
| F-11.2 | Transcript, summary and next steps | Transcript with speakers, a summary that separates decisions from discussion, and action items. Uses the user's dictionary for names. | Existing Pro users | 5. Bets | B | 6 | 3.5 | 2 |
| F-11.3 | Notes library and sharing | Notes next to history, a share link with expiry, retention settings. | Existing Pro users | 5. Bets | A | 4 | 1.5 | 1 |
| F-11.4 | Connector for AI tools | A read-only MCP server so Claude, ChatGPT and coding agents can read the user's notes and captures with their permission. Dictations are never exposed. | Builders | 5. Bets | A | 3 | 1 | 0.5 |

## Sized but not in the 24-week plan

Costed now, so the decision to wait is explicit and can be revisited.

| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |
|---|---|---|---|---|---|---|---|---|
| F-2.6 | Offline mode | On-device speech recognition for code and confidential work, and for use with no connection. The live product is cloud-only; Apple and Superwhisper cover offline. On the bet menu; pulled forward if privacy is a top-three cancellation reason at gate 3. | Builders | Not in 24 weeks | C | 12 | 9.5 | 0.5 |
| F-9.5 | Single sign-on, provisioning and audit log | SAML sign-on, SCIM and an audit log. Built when three paying teams of 20 or more ask for it. | Large teams | Not in 24 weeks | A | 8 | 3 | 2 |
| F-12.1 | iPhone companion | Quick Capture and dictation keyboard on iPhone. Apple has been tightening third-party keyboards; we wait for desktop retention and interview demand. | All | Not in 24 weeks | C | 15 | 12 | 0.5 |
| F-12.2 | Compliance programme for regulated buyers | Security audit and signed health-data agreements. The no-retention path (F-8.2) is built so this needs no re-architecture. | Healthcare, legal | Not in 24 weeks | A | 10 | 3.5 | 2 |
| F-12.4 | Read back in a chosen voice | Reads selected text, a draft or an Ask answer aloud in a voice the user picks, with a short preview of each voice. Waits because WhisperFlow's job is speech in, text out: the user's own voice is the input, the leader has no voice output, and nothing in the first 24 weeks needs one. Revisit if Ask (F-4.6) ships and people ask to hear answers, or for proofreading by ear. | All, people who need voice | Not in 24 weeks | B | 5 | 3 | 1 |
| F-12.3 | Transcribe an audio file | Upload a recording and get cleaned text. Useful, but not the daily habit. | All | Not in 24 weeks | A | 3 | 1 | 0.5 |

## Not building

| What | Why |
|---|---|
| A bot that joins calls | The live product records computer audio with no bot. Bots add consent friction and a second product surface. |
| Our own speech model | The leader trained one after two years and $80M. We buy from two vendors and own the test set that tells us which is better. |
| Voice cloning and synthetic voice personas | Outside the job: we turn speech into text and actions, not voice synthesis. |
| Call-centre features | Telephony, supervisors and service-level contracts are a different company. |
| Android app | Fourth platform. The leader shipped it 17 months after Mac. |
