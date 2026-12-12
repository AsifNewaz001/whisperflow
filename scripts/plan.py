"""Single source of truth for the WhisperFlow feature list and roadmap.

docs/feature-list.md, docs/feature-list.pdf and docs/roadmap.pdf are generated from this
file by scripts/build_docs.py, which also checks every total against capacity.

Estimates
- `trad` is the engineer-days we would have quoted for a team writing the code by hand.
- `cls` is the kind of work, which decides how much of it coding agents take off the
  engineer (see AI_FACTOR). What remains is "attention days": design, review and
  verification time that a person must spend.
- `qa` is QA days.
"""

WEEKS = 24
SPRINTS = 12  # two weeks each
ENGINEERS = 4
QA_PEOPLE = 1

# Share of an engineer's time that can be planned against features.
RUN_SHARE = 0.15        # user calls, support, on-call, releases
UNPLANNED_SHARE = 0.20  # rework, review overflow, surprises
QA_RUN_SHARE = 0.25     # release checks and triage

# Attention days per traditional engineer-day, by class of work (assumptions, recalibrated
# after sprint 1 against what actually merged).
AI_FACTOR = {
    "A": 0.35,  # web UI, CRUD, billing and glue: agents write and test most of it
    "B": 0.55,  # pipeline, prompts and evaluation: agents build, people judge quality
    "C": 0.80,  # OS-level, audio, text insertion: must be verified on real devices
}
CLASS_LABEL = {"A": "A: web and glue", "B": "B: pipeline and prompts", "C": "C: OS and audio"}

LANES = {
    "E1": "Engineer 1: client and OS",
    "E2": "Engineer 2: voice pipeline",
    "E3": "Engineer 3: product surfaces",
    "E4": "Engineer 4: platform and growth",
}

STAGES = [
    # key, name, sprints, weeks, outcome
    ("alpha", "1. Prove the core", (1, 3), "1 to 6", "30 design partners dictate daily on Mac"),
    ("beta", "2. Closed beta", (4, 5), "7 to 10", "All three modes with 500 invited users; billing on"),
    ("launch", "3. Public launch", (6, 6), "11 to 12", "Mac public launch in week 11, then follow-through"),
    ("expand", "4. Expand", (7, 9), "13 to 18", "Team pilots with sales and support, Windows closed beta"),
    ("bets", "5. Bets", (10, 12), "19 to 24", "Windows public beta, then bets chosen at gate 4"),
]
STAGE_NAME = {k: n for k, n, *_ in STAGES}
STAGE_NAME["later"] = "Not in 24 weeks"

EPICS = {
    0: ("Foundations", "The parts a user never asks for and every release depends on."),
    1: ("Sign-in and onboarding", "From download to a first good dictation in under two minutes."),
    2: ("Voice capture and pipeline", "Hold a key, speak, and have nothing lost on the way to the cloud."),
    3: ("Output, formatting and editing", "Text that is ready to send in the app it is going to."),
    4: ("Commands and Quick Capture", "Edit by voice, and capture a thought with no cursor."),
    5: ("Personalisation", "It gets your words right, and stays right."),
    6: ("History and personal stats", "A safety net when a paste fails, and proof of value."),
    7: ("Usage limits and billing", "A free plan that builds the habit and a clean path to paying."),
    8: ("Settings and privacy", "Plain answers to: what do you hear, read and keep?"),
    9: ("Teams and sharing", "One vocabulary, one invoice, one policy."),
    10: ("Windows", "The second platform and the second launch."),
    11: ("Notetaker (gated bet)", "Conversations into notes, for people who already dictate with us."),
    12: ("Later", "Costed now, so the decision to wait is explicit and can be revisited."),
}

# Standing work with no feature ID: every sprint from sprint 4, part of each lane goes to the
# quality loop (the lowest-scoring apps and clip types from the weekly review).
QUALITY_LOOP = {"E1": 1.5, "E2": 2.0, "E3": 1.0}
QUALITY_LOOP_FROM = 4

# id, epic, name, what it does and acceptance, who, stage, class, trad days, qa days, lane, sprints
F = [
    # ---- Epic 0: Foundations
    ("F-0.1", 0, "Desktop app shell",
     "Menu-bar app for macOS 14+ (Tauri 2 core with Swift plug-ins). Launch at login, single instance, quits cleanly. Idle memory under 150 MB and idle CPU under 1% are release checks.",
     "All", "alpha", "C", 6, 1, "E1", [1]),
    ("F-0.2", 0, "Signing, notarisation and auto-update",
     "Signed and notarised builds. Background update with staged rollout (5%, 25%, 100%) and one-click rollback. A broken build never reaches more than 5% of users.",
     "All", "alpha", "C", 4, 1, "E1", [3]),
    ("F-0.3", 0, "Feature flags and remote config",
     "Per-user and per-cohort flags with a kill switch for each mode and each vendor. Flag changes apply without an app update within 60 seconds.",
     "All", "alpha", "A", 2, 0.5, "E4", [1]),
    ("F-0.4", 0, "Metrics pipeline",
     "Stage timings for every dictation (capture, network, recognition, cleanup, insert), the ready-to-send flag, and funnel events. Respects the user's data choices. Dashboards for p95 and p99 latency per user.",
     "All", "alpha", "B", 5, 1, "E4", [2]),
    ("F-0.5", 0, "Golden audio and app-matrix test harness",
     "200 recorded clips with expected text (accents, fillers, corrections, jargon, whisper, noise) scored on every build, plus an automated run that dictates into the top 12 Mac apps on real machines and checks what landed. Owned by QA.",
     "Team", "alpha", "C", 6, 6, "E4", [1, 2]),
    ("F-0.6", 0, "CI, environments, crash and error reporting",
     "Preview, staging and production. Every pull request runs unit tests, the golden audio subset and agent-written web tests. Crash-free session rate is tracked per build.",
     "Team", "alpha", "A", 3, 0.5, "E4", [1]),
    ("F-0.7", 0, "In-app feedback on a dictation",
     "Thumbs up or down on any dictation with an optional note. With consent, attaches the audio and both transcripts. Lands in the weekly review queue tagged by app.",
     "All", "beta", "A", 3, 0.5, "E3", [4]),
    ("F-0.8", 0, "Status banner and slow-dictation notice",
     "If a vendor is degraded or the user's last five dictations were slow, the indicator says so and links to status. Clears itself on recovery.",
     "All", "launch", "A", 1.5, 0.5, "E3", [6]),
    ("F-0.9", 0, "Support console",
     "Internal page to look up an account's plan, allowance, flags, app version and recent error codes. No access to audio or transcripts.",
     "Team", "beta", "A", 3, 0.5, "E4", [5]),
    ("F-0.10", 0, "Website, pricing page, download and help centre",
     "Landing page with a 20-second demo, pricing, download, changelog and 15 help articles covering setup, permissions and privacy.",
     "All", "beta", "A", 6, 0.5, "E4", [5]),

    # ---- Epic 1: Sign-in and onboarding
    ("F-1.1", 1, "Sign-in",
     "Google, GitHub or email link. The desktop app signs in through the browser and returns by deep link; the session lives in the Keychain. Works again after 72 hours offline.",
     "All", "alpha", "A", 3, 0.5, "E4", [1]),
    ("F-1.2", 1, "Permissions wizard",
     "Walks through Microphone and Accessibility with a live check that advances as soon as each is granted. If a permission is later revoked, the indicator explains and reopens the right settings pane.",
     "All", "alpha", "C", 4, 0.5, "E3", [2]),
    ("F-1.3", 1, "Hotkey setup and conflict check",
     "Default: hold Fn to dictate. Detects that macOS has Fn set to emoji or input switching and shows the one setting to change. Detects clashes with Raycast and Spotlight. Every shortcut can be rebound.",
     "All", "alpha", "C", 3, 1, "E1", [1]),
    ("F-1.4", 1, "First-dictation practice",
     "Asks the user to say a messy sentence with a correction in it, shows before and after, and their speaking speed against a 45 words-a-minute typing baseline.",
     "All", "beta", "A", 3, 1, "E3", [4]),
    ("F-1.5", 1, "Role and stack starter vocabulary",
     "Pick a role (building with AI, product, sales, support, general). Loads about 50 terms for that role into the dictionary, all removable.",
     "Builders, GTM teams", "launch", "A", 3, 0.5, "E4", [6]),
    ("F-1.6", 1, "Microphone check and Bluetooth guard",
     "Input level meter in onboarding and settings. Warns when a Bluetooth headset has dropped to call-quality audio or when the input is silent, and offers the built-in microphone.",
     "All", "launch", "C", 3, 1.5, "E2", [6]),
    ("F-1.7", 1, "Waitlist, invites and cohorts",
     "Waitlist with role and operating system, invite codes, three invites per beta user, and cohort tags that drive flags and metrics.",
     "All", "alpha", "A", 2, 0.5, "E4", [2]),
    ("F-1.8", 1, "Try it in the browser",
     "A page where a visitor can dictate with their own microphone or play a sample and see raw and cleaned text, with no install and no account. Four tasks: prompt an agent, message a friend, make a list, draft an email.",
     "All", "beta", "A", 3, 0.5, "E4", [4]),

    # ---- Epic 2: Voice capture and pipeline
    ("F-2.1", 2, "Recording indicator",
     "Small floating pill that shows listening, working, done and error states with a live level meter. Never takes focus from the app being typed into. Position is adjustable.",
     "All", "alpha", "C", 5, 0.5, "E1", [2]),
    ("F-2.2", 2, "Audio capture, pre-roll and silence trimming",
     "16 kHz capture that starts within 50 ms of the key press. A short pre-roll buffer means the first word is never clipped (a known issue in the live product). On-device voice detection trims silence and reports 'no speech'.",
     "All", "alpha", "C", 6, 1.5, "E2", [1]),
    ("F-2.3", 2, "Streaming transport",
     "Audio streams to our gateway while the user is still speaking, over a connection kept warm between dictations. On a network blip it buffers up to 30 seconds locally and resumes without losing audio.",
     "All", "alpha", "B", 6, 2, "E2", [2]),
    ("F-2.4", 2, "Speech recognition router",
     "One interface over two speech vendors. Routes by health and latency, fails over inside a dictation, and passes the user's dictionary terms as hints. Vendors can be swapped by flag.",
     "All", "alpha", "B", 5, 1.5, "E2", [2]),
    ("F-2.5", 2, "Web workspace",
     "Signed-in web app for history, dictionary, snippets, settings and billing. Same components as the desktop settings window.",
     "All", "alpha", "A", 5, 1.5, "E3", [1]),
    ("F-2.7", 2, "Dictation controls",
     "Hold to talk; Fn+Space locks hands-free until pressed again; Esc cancels and inserts nothing; a warning at 5 minutes and a hard stop at 6; language picker with up to three preferred languages.",
     "All, people who need voice", "alpha", "B", 4, 0.5, "E2", [3]),
    ("F-2.8", 2, "Failure handling",
     "Clear states for: no speech, microphone lost mid-dictation, offline, service slow. Captured audio is kept and retried for 60 seconds; if it still fails the user can retry from history. Nothing spoken is silently dropped.",
     "All", "beta", "B", 4, 2, "E2", [4]),

    # ---- Epic 3: Output, formatting and editing
    ("F-3.1", 3, "Cleanup",
     "Removes fillers, resolves spoken corrections ('Tuesday, no, Wednesday'), adds punctuation and formats numbers. It may remove and reorder but never adds content. If the model is slow it falls back to rule-based cleanup rather than making the user wait.",
     "All", "alpha", "B", 6, 2, "E2", [3]),
    ("F-3.2", 3, "App-aware formatting",
     "Knows the app in front (editor, chat, email, issue tracker, documents) and formats for it: code identifiers in backticks in an editor, short lines in chat, greeting and sign-off in email.",
     "Builders, GTM teams", "beta", "B", 5, 2, "E2", [4]),
    ("F-3.3", 3, "Text insertion",
     "Inserts at the cursor in any app. Saves the clipboard, pastes, restores the clipboard. Works on non-QWERTY layouts (a known issue in the live product). A per-app table picks the method that works. A shortcut re-inserts the last dictation. Target: 99% success on the top 12 apps.",
     "All", "alpha", "C", 7, 3, "E1", [2, 3]),
    ("F-3.4", 3, "Review and restyle",
     "In history and the web workspace: see raw and cleaned text side by side, edit, and restyle with presets (concise, email, bullets, technical, casual).",
     "All", "launch", "A", 5, 1.5, "E4", [6]),
    ("F-3.5", 3, "Spoken structure",
     "Turns 'three things: first..., second..., third...' into a numbered list and long dictations into paragraphs, without the user saying 'new line'.",
     "All", "alpha", "B", 3, 0.5, "E2", [3]),
    ("F-3.6", 3, "Editor context for builders",
     "In Cursor, VS Code and Windsurf: spoken file names become file tags and spoken identifiers take the casing used in the open files. In terminals (Claude Code, Codex): plain text, no auto-submit.",
     "Builders", "beta", "C", 8, 2, "E1", [4, 5]),
    ("F-3.10", 3, "Sales and support app profiles",
     "Formatting profiles for Gmail and Superhuman replies, Salesforce and HubSpot notes, Zendesk and Intercom tickets, and LinkedIn messages: greeting and sign-off where expected, no markdown where the app shows it raw, CRM notes as short labelled lines.",
     "GTM teams", "expand", "B", 4, 1, "E2", [7]),
    ("F-3.7", 3, "Mixed-language dictation",
     "Speak in two languages in one sentence (Hindi-English, Bangla-English, Spanish-English) and get the intended output language. Bet: depends on vendor quality measured on our own clips.",
     "Multilingual", "bets", "B", 6, 2, "E2", [10]),
    ("F-3.8", 3, "Styles",
     "Tone per kind of app: formal, casual or very casual for email, work chat and personal messages. Shown with a live example before saving.",
     "All", "launch", "B", 4, 1, "E2", [6]),
    ("F-3.9", 3, "Voice replies to coding agents",
     "When several coding agents are running, hear which one needs you and answer by voice from any app. Sized, not planned: Claude Code, Cursor and Antigravity now ship their own voice input, so this is only worth building as a cross-tool inbox, and only if interviews show people running three or more agents at once.",
     "Builders", "later", "C", 8, 2, "E1", []),

    # ---- Epic 4: Commands and Quick Capture
    ("F-4.1", 4, "Command Mode",
     "Select text, hold Fn+Ctrl and say what to do: shorten, fix tone, turn into bullets, translate. Labelled beta until fewer than 1 in 5 commands is undone. Needs Pro or a trial.",
     "Builders, GTM teams", "beta", "B", 8, 2.5, "E2", [5]),
    ("F-4.2", 4, "Command preview, accept and undo",
     "Shows the change before it replaces the selection: accept with Tab, reject with Esc, undo after. A command never destroys text without a way back.",
     "All", "beta", "A", 4, 1.5, "E3", [5]),
    ("F-4.3", 4, "Quick Capture",
     "Fn+Shift from anywhere, with or without a cursor, records a thought into the scratchpad with a title and time. Syncs across devices.",
     "Builders, people who need voice", "beta", "B", 5, 0.5, "E3", [5]),
    ("F-4.4", 4, "Capture tags and action items",
     "Each capture is tagged (to-do, idea, recap, follow-up) and any tasks and dates are pulled out as checkboxes.",
     "Builders, GTM teams", "expand", "B", 3, 1, "E2", [7]),
    ("F-4.5", 4, "Send a capture to Linear, Notion or Slack",
     "One click or the spoken ending 'send to Linear' creates the issue, page or message with the capture filled in. Each tool connects once, at the first send. A connected calendar titles each capture with the meeting it was taken in.",
     "Builders", "expand", "A", 6, 2, "E3", [7]),
    ("F-4.6", 4, "Ask",
     "Hold the command key with nothing selected and ask a question; the answer shows in a small panel and is not inserted.",
     "All", "bets", "B", 4, 0.5, "E2", [12]),

    # ---- Epic 5: Personalisation
    ("F-5.1", 5, "Personal dictionary",
     "Add words, names and acronyms with optional 'sounds like' hints. Entries are passed to speech recognition and to cleanup. Syncs across devices.",
     "All", "alpha", "A", 4, 1, "E3", [2]),
    ("F-5.2", 5, "Learns from your edits",
     "If you fix a word right after a dictation, the fix is detected on the device and added to your dictionary, with a small notice and an undo. Rule from the live product: never correct the same thing twice. Can be turned off.",
     "All", "launch", "C", 7, 0.5, "E3", [6]),
    ("F-5.3", 5, "Snippets",
     "Say a trigger phrase to insert saved text, with variables for date and clipboard. Triggers must be at least two words to avoid misfires.",
     "GTM teams, builders", "beta", "A", 4, 1.5, "E3", [4]),
    ("F-5.4", 5, "Bulk import",
     "Import a CSV glossary, or point at a repository to pull component and package names into the dictionary, with a preview before saving.",
     "Builders, teams", "expand", "A", 3, 0.5, "E3", [8]),
    ("F-5.6", 5, "Starter snippet packs for sales and support",
     "One-click packs a team admin can load: after-demo follow-up, calendar link, pricing summary, refund timing, password reset, bug acknowledgement. Edited per team before publishing.",
     "GTM teams", "expand", "A", 2, 0.5, "E3", [8]),
    ("F-5.5", 5, "Custom rules per app",
     "A plain-language rule for one app, for example 'in Linear, write a user story and acceptance criteria'.",
     "Builders", "expand", "B", 3, 0.5, "E2", [9]),

    # ---- Epic 6: History and personal stats
    ("F-6.1", 6, "History",
     "Every dictation with app, time and word count. Copy, delete, re-insert. Stored on the device by default; cloud sync is a setting.",
     "All", "alpha", "A", 4, 1, "E3", [3]),
    ("F-6.2", 6, "Audio replay",
     "Replay the original audio for the last 14 days when cloud storage is on, next to raw and cleaned text.",
     "All", "expand", "B", 4, 0.5, "E2", [7]),
    ("F-6.3", 6, "Search, filter and export",
     "Search history, filter by app, mode and date, export to Markdown or CSV.",
     "All", "launch", "A", 3, 1, "E4", [6]),
    ("F-6.4", 6, "Personal stats and weekly share card",
     "Words dictated, speaking speed, time saved and streak, with a weekly card the user can share. Time saved uses the typing speed measured in onboarding.",
     "All", "launch", "A", 4, 0.5, "E4", [6]),
    ("F-6.5", 6, "History retention",
     "Keep history, delete after 24 hours, or never save. Applies on the device and in the cloud.",
     "All", "beta", "A", 2, 0.5, "E3", [4]),

    # ---- Epic 7: Usage limits and billing
    ("F-7.1", 7, "Weekly allowance and meter",
     "Free plan: 2,000 words a week on desktop, reset Monday 00:00 in the user's time zone. Meter in the app turns amber at 85%.",
     "Free users", "beta", "A", 4, 1.5, "E4", [4]),
    ("F-7.2", 7, "Finish the sentence, then ask",
     "A dictation that starts under the cap always completes and inserts, even if it ends over. Only then does the upgrade screen appear, with the user's own words and time saved.",
     "Free users", "beta", "A", 3, 1.5, "E4", [4]),
    ("F-7.3", 7, "Trial, checkout and entitlements",
     "14-day Pro trial with no card. Hosted checkout for Pro ($15 monthly, $144 yearly) and Team ($24 or $20 a seat). Plan changes reach the app within 5 seconds. Webhooks are idempotent.",
     "All paid", "beta", "A", 5, 2, "E4", [5]),
    ("F-7.4", 7, "Invoices, promo codes and referral",
     "Invoices with company and tax details, promo codes, and a referral link: the friend gets 30 days of Pro and the referrer a free month once the friend dictates 2,000 words.",
     "All paid", "beta", "A", 5, 0.5, "E4", [5]),
    ("F-7.5", 7, "Cancel, pause and reasons",
     "One-question exit survey. Offers a 30-day pause, or the matching fix for the reason given (privacy settings, a discount, help with accuracy).",
     "Paid users", "launch", "A", 3, 0.5, "E4", [6]),
    ("F-7.6", 7, "Fair-use guard",
     "Flags accounts that stream audio continuously (for example, a podcast piped in) and rate-limits them after a warning.",
     "Paid users", "expand", "B", 2, 0.5, "E2", [8]),
    ("F-7.7", 7, "Failed-payment recovery",
     "Three reminder emails over 10 days, a 3-day grace period, then a downgrade to Free with data intact.",
     "Paid users", "launch", "A", 2, 1, "E4", [6]),
    ("F-7.8", 7, "Local pricing and student discount",
     "Price by country for a test group in South Asia, and 50% off with a verified student email.",
     "Multilingual, students", "bets", "A", 3, 0.5, "E4", [10]),

    # ---- Epic 8: Settings and privacy
    ("F-8.1", 8, "Settings",
     "Input device, shortcuts, indicator position, launch at login, sounds.",
     "All", "alpha", "A", 3, 0.5, "E3", [3]),
    ("F-8.2", 8, "Data controls",
     "Audio is discarded after transcription unless cloud storage is on. One page states what is heard, read, stored and shared. A 'help improve WhisperFlow' choice is shown at first run (pre-selected, one click to decline, as in the live product) and can be changed at any time. No-retention mode keeps nothing on our servers and uses vendors under zero-retention terms; a test proves zero bytes are stored.",
     "All", "alpha", "B", 5, 0.5, "E4", [3]),
    ("F-8.3", 8, "Sensitive fields and apps",
     "Never listens or reads context in password fields. Built-in list of password managers and banking sites, editable by the user.",
     "All", "beta", "C", 4, 1.5, "E4", [4]),
    ("F-8.4", 8, "Export and delete my data",
     "Download everything as a ZIP, or delete the account and all data within 24 hours with an emailed receipt.",
     "All", "beta", "A", 3, 1, "E4", [5]),
    ("F-8.5", 8, "Latency inspector",
     "Per-dictation timings for each stage, and a 'copy diagnostics' button for support.",
     "Builders", "expand", "A", 2, 0.5, "E3", [9]),
    ("F-8.6", 8, "Context awareness",
     "Reads the app name and a small amount of text around the cursor to get names and capitalisation right. On by default, explained at first run, with an off switch per app. Never takes screenshots.",
     "All", "beta", "C", 5, 0.5, "E1", [3, 4]),

    # ---- Epic 9: Teams and sharing
    ("F-9.1", 9, "Team workspace and seat billing",
     "Create a team, invite by email or company domain, roles for owner, admin and member, seats added and removed with proration on one invoice.",
     "Teams", "expand", "A", 8, 2.5, "E4", [7, 8]),
    ("F-9.2", 9, "Shared dictionary and snippets",
     "Team words and snippets reach every member within a minute. Personal entries win when they conflict.",
     "Teams", "expand", "A", 5, 0.5, "E3", [8]),
    ("F-9.3", 9, "Team data policy",
     "An admin can lock training off and no-retention on for every seat, and require sign-in with the company Google domain.",
     "Team admins", "expand", "A", 4, 0.5, "E4", [8]),
    ("F-9.4", 9, "Team adoption and time-saved report",
     "Active seats, dictations per seat, words dictated and time saved, by week and by app. Exportable as the end-of-pilot report. No transcripts, ever.",
     "Team admins", "expand", "A", 3, 0.5, "E3", [8]),
    ("F-9.6", 9, "30-day team pilot",
     "A team lead starts a 30-day pilot for up to 25 seats with no card. Day-1 setup: invite, shared dictionary seeded from the company website, a starter snippet pack. Reminders to seats that have not dictated by day 3. The adoption report is emailed to the lead at day 30 with a one-click conversion to the team plan.",
     "GTM teams", "expand", "A", 3, 1, "E4", [9]),

    # ---- Epic 10: Windows
    ("F-10.1", 10, "Windows client: shell, hotkeys and insertion",
     "Windows 11 app on the same core: global hotkey, indicator, insertion by paste with clipboard restore, top 12 Windows apps in the test matrix. Closed beta at week 16.",
     "GTM teams, builders", "expand", "C", 12, 0.5, "E1", [6, 7, 8]),
    ("F-10.2", 10, "Windows client: audio, installer and updates",
     "Audio capture, signed installer, auto-update and crash reporting on Windows. Public beta and second launch at week 20.",
     "GTM teams, builders", "expand", "C", 8, 3, "E2", [8, 9]),

    # ---- Epic 11: Notetaker (gated bet)
    ("F-11.1", 11, "Meeting capture without a bot",
     "Records the computer's audio and the microphone during a call on Mac. One button to start, a reminder to tell participants, and an automatic stop when the call ends.",
     "Existing Pro users", "bets", "C", 8, 3, "E1", [10, 11]),
    ("F-11.2", 11, "Transcript, summary and next steps",
     "Transcript with speakers, a summary that separates decisions from discussion, and action items. Uses the user's dictionary for names.",
     "Existing Pro users", "bets", "B", 6, 2, "E2", [11]),
    ("F-11.3", 11, "Notes library and sharing",
     "Notes next to history, a share link with expiry, retention settings.",
     "Existing Pro users", "bets", "A", 4, 1, "E3", [11]),
    ("F-11.4", 11, "Connector for AI tools",
     "A read-only MCP server so Claude, ChatGPT and coding agents can read the user's notes and captures with their permission. Dictations are never exposed.",
     "Builders", "bets", "A", 3, 0.5, "E4", [11]),

    # ---- Later: sized, not planned
    ("F-2.6", 12, "Offline mode",
     "On-device speech recognition for code and confidential work, and for use with no connection. The live product is cloud-only; Apple and Superwhisper cover offline. On the bet menu; pulled forward if privacy is a top-three cancellation reason at gate 3.",
     "Builders", "later", "C", 12, 0.5, "E2", []),
    ("F-9.5", 12, "Single sign-on, provisioning and audit log",
     "SAML sign-on, SCIM and an audit log. Built when three paying teams of 20 or more ask for it.",
     "Large teams", "later", "A", 8, 2, "E4", []),
    ("F-12.1", 12, "iPhone companion",
     "Quick Capture and dictation keyboard on iPhone. Apple has been tightening third-party keyboards; we wait for desktop retention and interview demand.",
     "All", "later", "C", 15, 0.5, "E1", []),
    ("F-12.2", 12, "Compliance programme for regulated buyers",
     "Security audit and signed health-data agreements. The no-retention path (F-8.2) is built so this needs no re-architecture.",
     "Healthcare, legal", "later", "A", 10, 2, "E4", []),
    ("F-12.4", 12, "Read back in a chosen voice",
     "Reads selected text, a draft or an Ask answer aloud in a voice the user picks, with a short preview of each voice. Waits because WhisperFlow's job is speech in, text out: the user's own voice is the input, the leader has no voice output, and nothing in the first 24 weeks needs one. Revisit if Ask (F-4.6) ships and people ask to hear answers, or for proofreading by ear.",
     "All, people who need voice", "later", "B", 5, 1, "E2", []),
    ("F-12.3", 12, "Transcribe an audio file",
     "Upload a recording and get cleaned text. Useful, but not the daily habit.",
     "All", "later", "A", 3, 0.5, "E3", []),
]

# Things we decided not to build at all, with the reason.
NOT_BUILDING = [
    ("A bot that joins calls", "The live product records computer audio with no bot. Bots add consent friction and a second product surface."),
    ("Our own speech model", "The leader trained one after two years and $80M. We buy from two vendors and own the test set that tells us which is better."),
    ("Voice cloning and synthetic voice personas", "Outside the job: we turn speech into text and actions, not voice synthesis."),
    ("Call-centre features", "Telephony, supervisors and service-level contracts are a different company."),
    ("Android app", "Fourth platform. The leader shipped it 17 months after Mac."),
]

# Gates: when we decide, what we look at, and what changes if we miss.
GATES = [
    ("G1", 6, "Is the core good enough to widen?",
     ["Ready-to-send rate of 60% or more across 30 design partners",
      "p95 time from key release to text of 900 ms or less",
      "Insertion works in 97% or more of attempts on the top 12 apps",
      "10 of 30 partners would be 'very disappointed' to lose it"],
     "Miss: stay in alpha two more weeks and fix the lowest-scoring app or clip category; beta invites wait."),
    ("G2", 10, "Do we launch publicly?",
     ["Ready-to-send rate of 70% or more",
      "p95 of 700 ms or less; p99 tracked per user",
      "Half of week-1 beta users still dictating in week 2",
      "Crash-free sessions of 99.5% or more",
      "Command Mode: fewer than 1 in 4 commands undone (25%) to open at launch as a beta; the beta label comes off under 1 in 5 (20%)"],
     "Miss on quality or latency: launch slips a sprint. Miss on Command Mode (>25% undone): launch proceeds, the mode stays behind an opt-in flag."),
    ("G3", 14, "Did launch work, and where is the pull?",
     ["70% of installs make a first dictation within 10 minutes",
      "35% of new users dictate on day 7",
      "8% of closed-beta users who saw pricing pay within 30 days (billing opened in week 9, so the window closes by week 13; the leader reports about 20%). The launch cohort is read at week 16",
      "Top three churn reasons and top three requests from 20 interviews"],
     "Outcome: re-rank the Expand work. If privacy is a top-three churn reason, team policy lock (F-9.3) moves ahead of Windows and on-device mode (F-2.6) is pulled forward onto the Stage 5 shortlist; if teammates on Windows is the top request, Windows moves first."),
    ("G4", 18, "Which bets get weeks 19 to 24?",
     ["Week-4 retention by segment",
      "Revenue per paying user and team seats added",
      "Share of users asking for meeting notes, phone, or on-device mode in interviews",
      "Windows beta: insertion success and week-2 retention",
      "Team pilots: day-14 seat activation on the first pilots started manually in week 15 (day-30 active rate and paid conversion are read at week 22)"],
     "Outcome: pick from the bet menu by score for its cost in attention days. Default plan fits Windows public beta (6.5d) and Notetaker beta (12.5d), plus smaller bets that clear their bars (mixed-language at 3.5d if a vendor hits 70% on our clips, local pricing at 1d, Ask at 2d), holding the 9.5d on-device build unless privacy churn pulls it forward."),
]

# Go-to-market by stage.
GTM = [
    ("alpha", "Hand-picked", "30 design partners recruited one by one from agent-coding communities. Founder-led onboarding call for each. A shared channel and a weekly call."),
    ("beta", "Invite-only", "Waitlist opens with a 20-second demo. 500 invites, three invite codes per user. Ten developer creators get early access. Pricing page live; 14-day trial on."),
    ("launch", "Public launch 1", "Product Hunt launch for Mac in week 11, the way the leader launched each platform. Referral programme and weekly share card go live. One changelog post a day in launch week."),
    ("expand", "Land and expand", "Companies with three or more Pro users on one domain get a 30-day team pilot for their sales, support or success team, with a starter snippet pack and an adoption report at day 30. Target: 40% of invited seats active at day 30 (Clay reports about 50%). Windows waitlist, closed beta at week 16."),
    ("bets", "Launch 2 and experiments", "Windows public beta and second Product Hunt launch at week 20. Local pricing test in South Asia. Notetaker beta offered to Pro users first."),
]

# Bet menu for weeks 19 to 24. Score = 0.30 revenue + 0.30 retention + 0.25 wedge + 0.15 evidence, each 1 to 5.
BETS = [
    # name, feature ids, revenue, retention, wedge, evidence, note
    ("Windows public beta", ["F-10.2"], 4, 3, 3, 4, "Unblocks sales and support seats on Windows inside pilot companies. Already under way from stage 4."),
    ("On-device mode for code and confidential work", ["F-2.6"], 3, 3, 4, 3, "The leader is cloud-only; an open-source offline tool has 40,000 stars; cloud-only is a cited reason for leaving the leader. Costs latency and quality, so it needs interview evidence."),
    ("Voice replies across coding agents", ["F-3.9"], 2, 3, 2, 2, "Demoted: the agent tools now ship their own voice input. Only a cross-tool inbox would be ours."),
    ("Notetaker beta on Mac", ["F-11.1", "F-11.2", "F-11.3", "F-11.4"], 4, 4, 2, 3, "The leader's second product; raises price per seat. Sales teams already record calls (Clay uses a separate notetaker). Same account, dictionary and pipeline."),
    ("Mixed-language dictation", ["F-3.7"], 2, 3, 4, 2, "Large underserved need in South Asia; quality depends on vendors."),
    ("Local pricing and student discount", ["F-7.8"], 3, 2, 2, 4, "The leader saw a large conversion lift from local pricing in India."),
    ("Ask", ["F-4.6"], 2, 2, 2, 2, "Cheap; the leader's own founders found people use such actions rarely."),
    ("iPhone companion", ["F-12.1"], 3, 4, 2, 3, "Likely the top interview request. Large and platform-risky, so it competes for the next plan, not this one."),
]

# What we cut first if we are behind. Quality gates are never cut.
CUT_ORDER = [
    ("Ask (F-4.6) and mixed-language (F-3.7)", 5.5),
    ("Notetaker beta (F-11.1 to F-11.4) moves to the next plan", 12.5),
    ("Send to Linear, Notion, Slack (F-4.5): keep copy-to-clipboard", 2.0),
    ("Bulk import (F-5.4) and audio replay (F-6.2)", 3.0),
    ("Latency inspector (F-8.5) and fair-use guard (F-7.6)", 1.5),
    ("Windows stays a closed beta past week 24", 6.5),
]
