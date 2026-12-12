#!/usr/bin/env python3
"""Builds docs/feature-list.md, docs/feature-list.pdf and docs/roadmap.pdf from scripts/plan.py,
renders docs/system-architecture.pdf from scripts/architecture.html, and checks every total.

Run:  python3 scripts/build_docs.py          (add --no-pdf to skip Chrome)
"""
import html
import pathlib
import subprocess
import sys

import plan as P

ROOT = pathlib.Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
BUILD = ROOT / "scripts" / ".build"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def half(x):
    return round(x * 2) / 2


def fmt(x):
    return str(int(x)) if float(x).is_integer() else f"{x:.1f}"


# ---------- model ----------
FEATURES = []
for fid, epic, name, what, who, stage, cls, trad, qa, lane, sprints in P.F:
    ai = max(0.5, half(trad * P.AI_FACTOR[cls]))
    FEATURES.append(dict(id=fid, epic=epic, name=name, what=what, who=who, stage=stage, cls=cls,
                         trad=trad, ai=ai, qa=qa, lane=lane, sprints=sprints))

PLANNED = [f for f in FEATURES if f["stage"] != "later"]
LATER = [f for f in FEATURES if f["stage"] == "later"]

ENG_DAYS = P.ENGINEERS * 5 * P.WEEKS
ENG_PLANNABLE = ENG_DAYS * (1 - P.RUN_SHARE - P.UNPLANNED_SHARE)
QA_DAYS = P.QA_PEOPLE * 5 * P.WEEKS
QA_PLANNABLE = QA_DAYS * (1 - P.QA_RUN_SHARE)
QUALITY_DAYS = sum(P.QUALITY_LOOP.values()) * (P.SPRINTS - P.QUALITY_LOOP_FROM + 1)
FEATURE_DAYS = sum(f["ai"] for f in PLANNED)
PLANNED_DAYS = FEATURE_DAYS + QUALITY_DAYS
PER_SPRINT = ENG_PLANNABLE / P.SPRINTS
PER_LANE_SPRINT = PER_SPRINT / P.ENGINEERS


def stage_of_sprint(s):
    for key, _n, (a, b), *_ in P.STAGES:
        if a <= s <= b:
            return key
    raise ValueError(s)


def load():
    """attention days per (lane, sprint) and per sprint."""
    cell = {(l, s): 0.0 for l in P.LANES for s in range(1, P.SPRINTS + 1)}
    for f in PLANNED:
        for s in f["sprints"]:
            cell[(f["lane"], s)] += f["ai"] / len(f["sprints"])
    for lane, d in P.QUALITY_LOOP.items():
        for s in range(P.QUALITY_LOOP_FROM, P.SPRINTS + 1):
            cell[(lane, s)] += d
    return cell


def check():
    errors = []
    ids = [f["id"] for f in FEATURES]
    if len(ids) != len(set(ids)):
        errors.append("duplicate feature ids")
    for f in PLANNED:
        if not f["sprints"]:
            errors.append(f"{f['id']} has a stage but no sprint")
        for s in f["sprints"]:
            if stage_of_sprint(s) != f["stage"]:
                # a feature may start in the stage before the one it ships in
                if not (len(f["sprints"]) > 1 and stage_of_sprint(max(f["sprints"])) == f["stage"]):
                    errors.append(f"{f['id']} is in stage {f['stage']} but sprint {s} is {stage_of_sprint(s)}")
    cell = load()
    for s in range(1, P.SPRINTS + 1):
        tot = sum(cell[(l, s)] for l in P.LANES)
        if tot > PER_SPRINT + 0.01:
            errors.append(f"sprint {s} is over capacity: {tot:.1f} of {PER_SPRINT:.1f}")
        for l in P.LANES:
            if cell[(l, s)] > PER_LANE_SPRINT * 1.25 + 0.01:
                errors.append(f"{l} sprint {s} is over 125% of a lane: {cell[(l, s)]:.1f} of {PER_LANE_SPRINT:.1f}")
    if sum(f["qa"] for f in PLANNED) > QA_PLANNABLE:
        errors.append("QA over capacity")
    for _n, fids, *_ in P.BETS:
        for fid in fids:
            if fid not in ids:
                errors.append(f"bet refers to unknown {fid}")
    return errors


def report():
    cell = load()
    print(f"engineer days {ENG_DAYS}, plannable {ENG_PLANNABLE:.0f}; per sprint {PER_SPRINT:.1f}; per lane-sprint {PER_LANE_SPRINT:.1f}")
    print(f"QA days {QA_DAYS}, plannable {QA_PLANNABLE:.0f}; planned QA {sum(f['qa'] for f in PLANNED):.1f}")
    print(f"features planned {len(PLANNED)}, later {len(LATER)}; trad {sum(f['trad'] for f in PLANNED):.0f} -> attention {FEATURE_DAYS:.1f} + quality loop {QUALITY_DAYS:.1f} = {PLANNED_DAYS:.1f}")
    print("sprint  " + "  ".join(f"{l:>5}" for l in P.LANES) + "  total")
    for s in range(1, P.SPRINTS + 1):
        row = [cell[(l, s)] for l in P.LANES]
        print(f"S{s:<6} " + "  ".join(f"{v:5.1f}" for v in row) + f"  {sum(row):5.1f}")
    for key, name, *_ in P.STAGES:
        fs = [f for f in PLANNED if f["stage"] == key]
        print(f"{name:22} {len(fs):3} features  attention {sum(f['ai'] for f in fs):6.1f}  qa {sum(f['qa'] for f in fs):5.1f}")


def epics_in_stage(key):
    eps = sorted({f["epic"] for f in PLANNED if f["stage"] == key})
    return ", ".join(str(e) for e in eps)


# ---------- markdown ----------
def stage_summary_rows():
    rows = []
    for key, name, (a, b), weeks, outcome in P.STAGES:
        fs = [f for f in PLANNED if f["stage"] == key]
        cap = (b - a + 1) * PER_SPRINT
        rows.append((name, weeks, outcome, len(fs), sum(f["trad"] for f in fs), sum(f["ai"] for f in fs), cap, sum(f["qa"] for f in fs)))
    return rows


def feature_list_md():
    o = []
    o.append("# WhisperFlow: feature list\n")
    o.append("Generated from `scripts/plan.py` by `scripts/build_docs.py`. Edit the data, not this file. The PDF next to it is built from the same data.\n")
    o.append("## How to read this\n")
    o.append("- **Stage** says when a feature ships. Stages end in a gate (see [roadmap.md](./roadmap.md)); what follows a gate can be re-ranked by what users told us.")
    o.append("- **Estimate** is in attention days: the design, review and verification time a person must spend. The team works with coding agents, so typing the code is not the cost. The older hand-written estimate is shown beside it so the assumption is visible.")
    o.append("- **Class** is the kind of work, which sets how much agents take off the engineer:\n")
    o.append("| Class | Kind of work | Attention days per hand-written day | Why |")
    o.append("|---|---|---|---|")
    why = {"A": "Agents write and test most of it; people review", "B": "Agents build it; people judge output quality on real audio", "C": "Has to be verified on real machines, apps and microphones"}
    for c in "ABC":
        o.append(f"| {c} | {P.CLASS_LABEL[c][3:]} | {P.AI_FACTOR[c]} | {why[c]} |")
    o.append("\nThese three factors are assumptions. They are recalibrated after sprint 1 against what actually merged. Evidence for the direction is in [research.md](./research.md), section 7.\n")
    o.append("## Summary\n")
    o.append("| Stage | Weeks | Outcome | Epics with features in it | Features | Hand-written days | Attention days | Capacity | QA days |")
    o.append("|---|---|---|---|---|---|---|---|---|")
    for (key, *_), (name, weeks, outcome, n, trad, ai, cap, qa) in zip(P.STAGES, stage_summary_rows()):
        o.append(f"| {name} | {weeks} | {outcome} | {epics_in_stage(key)} | {n} | {fmt(trad)} | {fmt(ai)} | {fmt(round(cap))} | {fmt(qa)} |")
    o.append(f"| Quality loop (no feature ID) | 7 to 24 | Fix the lowest-scoring apps and clip types every sprint |  |  |  | {fmt(QUALITY_DAYS)} |  |  |")
    o.append(f"| **Total planned** | 1 to 24 |  | 0 to 11 | **{len(PLANNED)}** | **{fmt(sum(f['trad'] for f in PLANNED))}** | **{fmt(PLANNED_DAYS)}** | **{fmt(round(ENG_PLANNABLE))}** | **{fmt(sum(f['qa'] for f in PLANNED))} of {fmt(round(QA_PLANNABLE))}** |")
    o.append(f"\nCapacity is {P.ENGINEERS} engineers x 5 days x {P.WEEKS} weeks = {ENG_DAYS} days, less {int(P.RUN_SHARE*100)}% for user calls, support and releases and {int(P.UNPLANNED_SHARE*100)}% for rework and surprises, leaving {fmt(round(ENG_PLANNABLE))} to plan. Features take {fmt(FEATURE_DAYS)} and the standing quality loop {fmt(QUALITY_DAYS)}, {fmt(PLANNED_DAYS)} in all. The remaining {fmt(round(ENG_PLANNABLE - PLANNED_DAYS))} days are deliberately unassigned: they go wherever each gate says they should.\n")
    for e, (title, goal) in P.EPICS.items():
        fs = [f for f in FEATURES if f["epic"] == e]
        if not fs:
            continue
        o.append(f"## Epic {e}: {title}\n" if e != 12 else "## Sized but not in the 24-week plan\n")
        o.append(f"{goal}\n")
        o.append("| ID | Feature | What it does and how we know it works | For | Stage | Class | Hand-written days | Attention days | QA days |")
        o.append("|---|---|---|---|---|---|---|---|---|")
        for f in fs:
            o.append(f"| {f['id']} | {f['name']} | {f['what']} | {f['who']} | {P.STAGE_NAME[f['stage']]} | {f['cls']} | {fmt(f['trad'])} | {fmt(f['ai'])} | {fmt(f['qa'])} |")
        o.append("")
    o.append("## Not building\n")
    o.append("| What | Why |")
    o.append("|---|---|")
    for what, why_ in P.NOT_BUILDING:
        o.append(f"| {what} | {why_} |")
    o.append("")
    return "\n".join(o)



# ---------- roadmap markdown ----------
METRICS = [
    # metric, why, G1 (week 6), G2 (week 10), week 24, reference
    ("Ready-to-send rate (north star)", "Share of dictations sent with no edit. It is what the user feels.", "60%", "70%", "78%", "The leader scores 79.4% on its own benchmark [S8]"),
    ("Key release to text, p95", "Slow text sends people back to the keyboard.", "900 ms", "700 ms", "700 ms, p99 under 1.5 s", "The leader budgets 700 ms and manages p90 and p99 [S23], [S25]"),
    ("Insertion success, top 12 apps", "A dictation that does not land is worse than none.", "97%", "99%", "99.5%", "Our own measure"),
    ("First dictation within 10 minutes of install", "Permissions are where installs die.", "n/a", "70%", "80%", "Our own measure"),
    ("Dictations per active user per day", "Habit.", "10", "20", "40", "The leader reports about 100 [S28]"),
    ("New users still dictating on day 7", "Early retention.", "n/a", "n/a (measured at gate 3: 35%)", "45%", "Assumption until gate 3"),
    ("Free users paying within 30 days", "Revenue.", "n/a", "n/a (measured at gate 3: 8%)", "10%", "The leader reports about 20% [S28]"),
    ("Command Mode undo rate", "Trust in a mode that rewrites text.", "n/a", "Under 25% to open as a beta", "Under 20% (beta label comes off)", "The leader still ships this mode as an opt-in beta [S3]"),
    ("Team pilot seats active at day 30", "Revenue: the land-and-expand motion.", "n/a", "n/a", "40%, and half of pilots convert", "Clay reports about 50% of its GTM organisation in a one-month pilot [S50]"),
]

DEPENDENCIES = [
    ("F-2.2, F-2.3, F-2.4, F-3.1", "The pipeline is a chain: capture (sprint 1), transport and recognition (sprint 2), model cleanup (sprint 3). Rule-based cleanup runs in sprint 2 so the team dictates daily before the cleanup model lands in sprint 3."),
    ("F-0.4 and F-0.5 before gate 1", "The gate is a set of measurements. Without the metrics pipeline and the test harness there is nothing to decide with."),
    ("F-8.2 before outside users", "Data controls and the no-retention path (sprint 3) ship before the 30 design partners onboard in week 5 and before closed-beta invites open in sprint 4. Retrofitting privacy is slower and loses trust."),
    ("F-3.3 before F-4.1 and F-5.2", "Command Mode and learning from edits both depend on reading and writing text in other apps reliably."),
    ("F-8.6 starts before F-3.6", "Core context reading (F-8.6, sprints 3 to 4) begins a sprint ahead of editor file-and-symbol grounding (F-3.6, sprints 4 to 5)."),
    ("F-7.1, F-7.2, F-7.3 before F-9.1", "Team billing extends single-user entitlements."),
    ("F-9.1, F-9.2, F-9.4 before F-9.6", "A pilot needs seats, a shared dictionary and a report to end on."),
    ("Shared core before F-10.1", "Windows reuses the Rust core, the gateway and every web surface; only the OS plug-ins are new."),
    ("F-4.3 and the pipeline before Epic 11", "Meeting notes reuse capture, the dictionary and the account. That is why it is a bet we can afford."),
]

RISKS = [
    ("Apple's built-in dictation becomes good enough", "macOS 27 dictation fixes punctuation and spelling on device [S37]", "Compete where the built-in does not: names and symbols, per-app formatting, snippets, commands, memory across devices, agents. Watch the share of churn reasons that say 'built-in is enough' at every gate."),
    ("Agent-written code ships faster than we can verify it", "Industry data: incidents per pull request up 243% and review time up 442% where tests lag [S42]", "QA owns a test system, not a test queue. No merge without the golden audio subset and web tests passing. 20% of engineer time is held for rework. Staged rollout stops a bad build at 5%."),
    ("Coding-agent tools ship their own voice input", "Claude Code, Cursor and Antigravity already do [S48], [S49]", "Do not build our edge on being the voice of one tool. Be the layer across tools with one vocabulary. Watch share of dictations by app; voice replies to agents was demoted from wedge to a low-scored bet for this reason."),
    ("Speech vendor price or latency moves against us", "List prices differ by 3x between vendors [S44]", "Two vendors behind one router from sprint 2; our own clip set decides; contract terms reviewed at gate 2."),
    ("A privacy incident", "The leader had one in early 2026 [S35]", "One plain page on what is heard, read and kept; per-app context switch; zero-byte test on every release; team-wide lock."),
    ("Command Mode damages someone's text", "The leader keeps it opt-in after two years [S3]", "Preview before replace, undo always, a public undo-rate gate before the beta label comes off."),
    ("Windows takes more than we planned", "The leader needed 5.5 months to follow Mac with Windows [S30]", "It starts in sprint 6 on a shared core, with its own test rig. If insertion success is under 97% at week 20 it stays a closed beta (last item in the cut order)."),
]


def roadmap_md():
    cell = load()
    byid = {f["id"]: f for f in FEATURES}
    o = []
    o.append("# WhisperFlow: 24-week roadmap\n")
    o.append("The timeline view is [roadmap.pdf](./roadmap.pdf). Tables in this file are generated from `scripts/plan.py`, the same data as the feature list, so the numbers cannot drift apart. Source numbers like [S21] refer to [research.md](./research.md).\n")
    o.append("## 1. How this roadmap works\n")
    o.append("1. **Stages end in gates.** A gate is a short list of measurements and a decision. Weeks 1 to 10 are committed scope, because we know what a dictation product needs in order to exist. From gate 3 on, the order follows evidence.")
    o.append("2. **Sequence is decided by three things:** revenue, retention, and where we can be different from the alternatives. Features are scored on those three plus the strength of the user evidence (section 8).")
    o.append("3. **Users are in the loop every week.** Five conversations a week, one per engineer and QA in rotation, summarised on one page for Monday planning. The leader's own team works this way: \"talking to users, building things, and shipping things themselves every week\" [S15].")
    o.append("4. **The team is AI-native.** Engineers direct coding agents; the leader reports that less than 1% of its code is written by hand [S15]. So the plan is not limited by how fast code can be typed. It is limited by how fast changes can be verified on real machines and how fast users can teach us what to build. Capacity is planned in attention days for that reason.")
    o.append("5. **All three modes are built early and released by quality.** Dictation, Quick Capture and Command Mode are all in beta users' hands by week 10. Each one widens only when its own measure passes.\n")
    o.append("## 2. Capacity\n")
    o.append("| | Engineers | QA |")
    o.append("|---|---|---|")
    o.append(f"| People | {P.ENGINEERS} | {P.QA_PEOPLE} |")
    o.append(f"| Days in 24 weeks | {ENG_DAYS} | {QA_DAYS} |")
    o.append(f"| Held for user calls, support, on-call, releases | {int(P.RUN_SHARE*100)}% | {int(P.QA_RUN_SHARE*100)}% (release checks, triage) |")
    o.append(f"| Held for rework and surprises | {int(P.UNPLANNED_SHARE*100)}% | n/a |")
    o.append(f"| Plannable days | {fmt(round(ENG_PLANNABLE))} ({fmt(PER_SPRINT)} a sprint) | {fmt(round(QA_PLANNABLE))} |")
    o.append(f"| Planned | {fmt(PLANNED_DAYS)}: {fmt(FEATURE_DAYS)} on features, {fmt(QUALITY_DAYS)} on the quality loop | {fmt(sum(f['qa'] for f in PLANNED))} |")
    o.append(f"| Left unassigned on purpose | {fmt(round(ENG_PLANNABLE - PLANNED_DAYS))} | {fmt(QA_PLANNABLE - sum(f['qa'] for f in PLANNED))} |")
    o.append("")
    o.append("**How estimates were made.** Each feature has a hand-written estimate (what we would have quoted without agents) and a class of work. The class sets how many attention days remain:\n")
    o.append("| Class | Kind of work | Attention days per hand-written day |")
    o.append("|---|---|---|")
    for c in "ABC":
        o.append(f"| {c} | {P.CLASS_LABEL[c][3:]} | {P.AI_FACTOR[c]} |")
    o.append("")
    o.append("These factors are assumptions and the weakest numbers in this plan. The direction is supported: the heaviest AI users merge 2.3 times what they did a year ago, and Stripe merges more than 1,300 agent-written pull requests a week [S40], [S41]. The limits are also documented: review time and incidents rise where tests lag [S42], and none of the agentic test tools we found covers native desktop apps, audio or OS permissions [S43]. That is why OS and audio work keeps 80% of its hand-written estimate, and why QA builds a test system in sprint 1 instead of testing by hand.\n")
    o.append("**Recalibration.** After sprint 1 we compare attention days planned with attention days spent and reset the three factors. The unassigned days absorb the difference in either direction.\n")
    o.append("**The quality loop.** From sprint 4, part of three lanes is reserved every sprint for work with no feature ID: fixing the lowest-scoring apps and clip types from the weekly review. For a dictation product this is most of what makes users stay.\n")
    o.append("## 3. Team\n")
    o.append("| Lane | Owns | Also |")
    o.append("|---|---|---|")
    o.append("| Engineer 1: client and OS | Desktop shell, hotkeys, indicator, insertion, context reader, Windows client | Release captain in rotation |")
    o.append("| Engineer 2: voice pipeline | Capture, transport, speech router, cleanup and command models, test clips | Vendor relationships |")
    o.append("| Engineer 3: product surfaces | Onboarding, web workspace, history, dictionary, capture and command screens | Design lead (there is no designer); help centre |")
    o.append("| Engineer 4: platform and growth | Sign-in, flags, metrics, billing, limits, teams, website, referral | Data for every gate review |")
    o.append("| QA | The test system: golden audio, app matrix on real machines, agent-written web tests, release gates | Runs the weekly quality review |")
    o.append("")
    o.append("### How we work\n")
    o.append("- **Engineers own features end to end,** from the one-page spec to the number that says it worked. Nobody waits for a finished spec; writing it is part of the job.")
    o.append("- **Small, reviewed changes, shipped weekly.** Releases go out every week from sprint 2, behind flags and a staged rollout (5%, 25%, 100%). The leader ships about seven releases a month [S34].")
    o.append("- **Agents write much of the code; people own it.** Every change has a named engineer who reviewed it and can explain it. The thinking, the spec and the judgement on quality stay with people.")
    o.append("- **A new person ships to production in their first week,** on a small, real change.")
    o.append("- **Every feature starts with its measure.** The acceptance line in the feature list is written before the work begins.")
    o.append("- **Quality is decided by the test set,** not by opinion: see [evaluation.md](./evaluation.md).")
    o.append("- **Everyone talks to users.** One conversation a week each, in rotation, summarised on one page for Monday planning.\n")
    o.append("## 4. Stages\n")
    o.append("| Stage | Weeks | Outcome | Go-to-market motion | Features | Attention days | Capacity |")
    o.append("|---|---|---|---|---|---|---|")
    motion = {k: m for k, m, _w in P.GTM}
    for key, name, (a, b_), weeks, outcome in P.STAGES:
        fs = [f for f in PLANNED if f["stage"] == key]
        used = sum(cell[(l, s)] for l in P.LANES for s in range(a, b_ + 1))
        o.append(f"| {name} | {weeks} | {outcome} | {motion[key]} | {len(fs)} | {fmt(half(used))} | {fmt(round((b_-a+1)*PER_SPRINT))} |")
    o.append("\nAttention days here sum the sprint work done in those weeks (including the quality loop from sprint 4, plus 2 days of F-8.6 started in sprint 3 before it ships in stage 2, which is why stages 1 and 2 show 63.5 and 50 days here versus 61.5 and 43 feature-ship days in the feature list).\n")
    o.append("## 5. Sprint plan\n")
    o.append("Feature IDs by lane and two-week sprint. Names and acceptance are in [feature-list.md](./feature-list.md).\n")
    o.append("| Sprint | Weeks | Stage | Engineer 1 | Engineer 2 | Engineer 3 | Engineer 4 | Days used |")
    o.append("|---|---|---|---|---|---|---|---|")
    for s in range(1, P.SPRINTS + 1):
        cols = []
        for lane in P.LANES:
            ids = [f["id"] for f in PLANNED if f["lane"] == lane and s in f["sprints"]]
            if s >= P.QUALITY_LOOP_FROM and lane in P.QUALITY_LOOP:
                ids.append("quality loop")
            cols.append(", ".join(ids) if ids else "unassigned")
        tot = sum(cell[(l, s)] for l in P.LANES)
        o.append(f"| S{s} | {2*s-1} to {2*s} | {P.STAGE_NAME[stage_of_sprint(s)]} | " + " | ".join(cols) + f" | {fmt(half(tot))} of {fmt(PER_SPRINT)} |")
    o.append("")
    o.append("## 6. Gates\n")
    o.append("| Gate | End of week | Question | What we look at | If we miss, or what it changes |")
    o.append("|---|---|---|---|---|")
    for g, wk, q, checks, miss in P.GATES:
        o.append(f"| {g} | {wk} | {q} | {'; '.join(checks)} | {miss} |")
    o.append("\nMilestones between gates: Mac public launch in week 11, Windows closed beta in week 16, Windows public beta in week 20, next-plan review in week 24.\n")
    o.append("## 7. Go-to-market by stage\n")
    o.append("| Stage | Motion | What we do |")
    o.append("|---|---|---|")
    for key, m, what in P.GTM:
        o.append(f"| {P.STAGE_NAME[key]} | {m} | {what} |")
    o.append("")
    o.append("Why this shape: the leader grew mainly by word of mouth, treated each platform as a separate launch (five Product Hunt launches, three at number one), and found referral a small part of early growth [S29], [S30], [S31]. We copy the launch rhythm, keep referral cheap, and put the effort into the thing that produces word of mouth: text that is ready to send.\n")
    o.append("## 8. Success metrics\n")
    o.append("| Metric | Why it matters | Gate 1 (week 6) | Gate 2 (week 10) | Week 24 | Reference |")
    o.append("|---|---|---|---|---|---|")
    for m in METRICS:
        o.append("| " + " | ".join(m) + " |")
    o.append("\nAll targets are ours and are reset at each gate from what we measured.\n")
    o.append("## 9. How work gets re-ranked\n")
    o.append("Every Monday, and formally at each gate, candidate work is scored: 0.30 revenue + 0.30 retention + 0.25 wedge + 0.15 evidence, each from 1 to 5, then compared with its cost in attention days.\n")
    o.append("Inputs: the week's five user conversations, ready-to-send rate by app and clip type, thumbs-down feedback by app, cancellation reasons, support tags, latency per user.\n")
    o.append("Rules we commit to now:\n")
    o.append("- If privacy is a top-three cancellation reason at gate 3, the team data policy (F-9.3) moves ahead of the Windows client and on-device mode (F-2.6) is pulled forward onto the stage 5 shortlist.")
    o.append("- If more than 30% of beta users ask for Windows for a teammate, Windows starts a sprint earlier and capture integrations (F-4.5) wait.")
    o.append("- If early team pilots reach 40% of seats active at day 14 (and confirm at day 30 by week 22), the sales and support profiles and snippet packs get the next quality-loop days ahead of builder features.")
    o.append("- If Command Mode's undo rate is above 25% at gate 2, it stays behind an opt-in flag at launch and its lane goes to the quality loop; the beta label comes off only under 20%.")
    o.append("- If people who need voice retain 10 points better than builders at gate 3 (closed-beta cohort, confirmed week 16 on launch users), hands-free control of the whole app becomes stage 4 work.\n")
    o.append("### Bet menu for weeks 19 to 24\n")
    o.append("| Bet | Features | Revenue | Retention | Wedge | Evidence | Score | Attention days | Why |")
    o.append("|---|---|---|---|---|---|---|---|---|")
    scored = []
    for name, fids, rev, ret, wedge, ev, note in P.BETS:
        scored.append((0.30 * rev + 0.30 * ret + 0.25 * wedge + 0.15 * ev, name, fids, rev, ret, wedge, ev, note))
    for score, name, fids, rev, ret, wedge, ev, note in sorted(scored, reverse=True):
        o.append(f"| {name} | {', '.join(fids)} | {rev} | {ret} | {wedge} | {ev} | {score:.2f} | {fmt(sum(byid[i]['ai'] for i in fids))} | {note} |")
    o.append("\nThese scores are our starting view, weighed against attention-day cost at gate 4 from interviews, retention by segment and revenue. The default sprint plan pairs Windows public beta (6.5d) and Notetaker beta (12.5d) with smaller bets that fit the remaining lanes (mixed-language at 3.5d only if a vendor clears the 70% bench bar in evaluation.md, local pricing at 1d, Ask at 2d), holding the 9.5d on-device build unless privacy churn demands it.\n")
    o.append("## 10. Dependencies\n")
    o.append("| Dependency | Why |")
    o.append("|---|---|")
    for d, why_ in DEPENDENCIES:
        o.append(f"| {d} | {why_} |")
    o.append("")
    o.append("## 11. What we cut under pressure\n")
    o.append("In this order. Days are attention days freed.\n")
    o.append("| Order | Cut | Days freed |")
    o.append("|---|---|---|")
    for i, (what, d) in enumerate(P.CUT_ORDER, 1):
        o.append(f"| {i} | {what} | {fmt(d)} |")
    o.append("\nNever cut: the quality gates, the privacy tests, and finishing a dictation that is in progress.\n")
    o.append("## 12. Risks\n")
    o.append("| Risk | Evidence | What we do |")
    o.append("|---|---|---|")
    for r in RISKS:
        o.append("| " + " | ".join(r) + " |")
    o.append("")
    return "\n".join(o)

# ---------- html / pdf ----------
CSS = """
@page { size: A4 landscape; margin: 9mm; }
* { box-sizing: border-box; }
body { font-family: -apple-system, 'Helvetica Neue', Arial, sans-serif; color: #111827; font-size: 8.6px; line-height: 1.32; margin: 0; }
h1 { font-size: 17px; margin: 0 0 2px; }
h2 { font-size: 11.5px; margin: 10px 0 4px; }
.sub { color: #4b5563; font-size: 9px; margin: 0 0 6px; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 1px solid #d1d5db; padding: 3px 4px; vertical-align: top; text-align: left; }
th { background: #111827; color: #fff; font-weight: 600; font-size: 8px; }
tr { page-break-inside: avoid; }
.num { text-align: right; white-space: nowrap; }
.pill { display: inline-block; padding: 0 4px; border-radius: 6px; font-size: 7.6px; white-space: nowrap; }
.alpha { background: #fbf1dc; color: #3b2f12; } .beta { background: #f8dcc9; color: #43200d; } .launch { background: #f1c3c9; color: #45131f; }
.expand { background: #c9c3e9; color: #1d1647; } .bets { background: #3b3470; color: #ffffff; } .later { background: #e5e7eb; color: #374151; }
.kpi .alpha { border-left-color: #e4b653; } .kpi .beta { border-left-color: #dc8150; } .kpi .launch { border-left-color: #c25067; }
.kpi .expand { border-left-color: #5d4bb0; } .kpi .bets { border-left-color: #1c1640; }
.kpi .bets .small { color: #d9d5f2; }
.kpi .epics { display: block; margin-top: 3px; padding-top: 3px; border-top: 1px solid rgba(0,0,0,.12); font-size: 7.6px; }
.kpi .bets .epics { border-top-color: rgba(255,255,255,.25); }
h2 { break-after: avoid; }
thead { display: table-header-group; }
.epic-small { break-inside: avoid; }
.page { page-break-after: always; }
.page:last-child { page-break-after: auto; }
.grid td { font-size: 6.7px; line-height: 1.18; padding: 2px 3px; }
.grid th { font-size: 7.2px; padding: 2px 3px; }
.cellf { margin: 0 0 1px; padding: 0 2px; border-radius: 3px; }
.lane { font-weight: 700; width: 86px; background: #f3f4f6; }
.band th { text-align: center; }
.kpi { display: flex; gap: 6px; margin: 4px 0 6px; }
.kpi div { flex: 1; border: 1px solid #d1d5db; border-left: 4px solid #4f46e5; padding: 4px 6px; border-radius: 4px; }
.kpi b { display: block; font-size: 12px; }
.cols { display: flex; gap: 8px; }
.cols > div { flex: 1; }
ul { margin: 2px 0 0 14px; padding: 0; }
.small { font-size: 7.6px; color: #4b5563; }
"""

E = html.escape


def page(title, body):
    return f"<!doctype html><html><head><meta charset='utf-8'><title>{E(title)}</title><style>{CSS}</style></head><body>{body}</body></html>"


def feature_list_html():
    b = ["<h1>WhisperFlow: feature list</h1>",
         f"<p class='sub'>{len(PLANNED)} planned features in 12 epics, {len(LATER)} sized for later. Estimates are attention days for a team of 4 engineers and 1 QA working with coding agents. Source of truth: scripts/plan.py.</p>"]
    b.append("<div class='kpi'>")
    for (key, *_), (name, weeks, outcome, n, trad, ai, cap, qa) in zip(P.STAGES, stage_summary_rows()):
        eps = epics_in_stage(key)
        b.append(f"<div class='{key}'><span class='small'>{E(name)} · weeks {weeks}</span><b>{n} features · {fmt(ai)} days</b><span class='small'>{E(outcome)}</span><span class='epics'>Epics {eps}</span></div>")
    b.append("</div>")
    b.append("<p class='small' style='margin:0 0 6px'>Each card is one stage of the roadmap; the Epics line says which epics below have features shipping in it. Stage colours match the Stage column in every table.</p>")
    b.append("<table><tr><th>Class</th><th>Kind of work</th><th>Attention days per hand-written day</th></tr>" + "".join(
        f"<tr><td>{c}</td><td>{E(P.CLASS_LABEL[c][3:])}</td><td>{P.AI_FACTOR[c]}</td></tr>" for c in "ABC") + "</table>")
    for e, (title, goal) in P.EPICS.items():
        fs = [f for f in FEATURES if f["epic"] == e]
        if not fs:
            continue
        b.append(f"<section class='{'epic-small' if len(fs) <= 8 else 'epic'}'>")
        b.append(f"<h2>{'Epic ' + str(e) + ': ' + E(title) if e != 12 else 'Sized but not in the 24-week plan'} <span class='small'>{E(goal)}</span></h2>")
        b.append("<table><thead><tr><th style='width:42px'>ID</th><th style='width:120px'>Feature</th><th>What it does and how we know it works</th><th style='width:86px'>For</th><th style='width:74px'>Stage</th><th style='width:26px'>Class</th><th style='width:36px'>Hand days</th><th style='width:44px'>Attention days</th><th style='width:26px'>QA</th></tr></thead><tbody>")
        for f in fs:
            b.append(f"<tr><td>{f['id']}</td><td><b>{E(f['name'])}</b></td><td>{E(f['what'])}</td><td>{E(f['who'])}</td><td><span class='pill {f['stage']}'>{E(P.STAGE_NAME[f['stage']])}</span></td><td>{f['cls']}</td><td class='num'>{fmt(f['trad'])}</td><td class='num'>{fmt(f['ai'])}</td><td class='num'>{fmt(f['qa'])}</td></tr>")
        b.append("</tbody></table></section>")
    b.append("<section class='epic-small'><h2>Not building</h2><table><thead><tr><th style='width:180px'>What</th><th>Why</th></tr></thead><tbody>" + "".join(
        f"<tr><td>{E(w)}</td><td>{E(y)}</td></tr>" for w, y in P.NOT_BUILDING) + "</tbody></table></section>")
    return page("WhisperFlow feature list", "".join(b))


def roadmap_html():
    cell = load()
    b = ["<div class='page'>",
         "<h1>WhisperFlow: 24-week roadmap</h1>",
         "<p class='sub'>4 engineers and 1 QA, each engineer directing coding agents. Five stages, each ending in a gate where user evidence and metrics decide what comes next. Cells show feature IDs with attention days.</p>"]
    b.append("<div class='kpi'>"
             f"<div><span class='small'>Engineer days in 24 weeks</span><b>{ENG_DAYS}</b><span class='small'>4 x 5 x 24</span></div>"
             f"<div><span class='small'>Held back</span><b>{int((P.RUN_SHARE+P.UNPLANNED_SHARE)*100)}%</b><span class='small'>{int(P.RUN_SHARE*100)}% users, support, releases · {int(P.UNPLANNED_SHARE*100)}% rework</span></div>"
             f"<div><span class='small'>Plannable attention days</span><b>{fmt(round(ENG_PLANNABLE))}</b><span class='small'>{fmt(PER_SPRINT)} a sprint</span></div>"
             f"<div><span class='small'>Planned</span><b>{fmt(PLANNED_DAYS)}</b><span class='small'>{fmt(FEATURE_DAYS)} features + {fmt(QUALITY_DAYS)} quality loop; {fmt(round(ENG_PLANNABLE - PLANNED_DAYS))} left for what the gates tell us</span></div>"
             f"<div><span class='small'>QA days planned</span><b>{fmt(sum(f['qa'] for f in PLANNED))} of {fmt(round(QA_PLANNABLE))}</b><span class='small'>QA owns the test system</span></div>"
             "</div>")
    # timeline grid
    b.append("<table class='grid'><tr class='band'><th></th>")
    for key, name, (a, c), weeks, _o in P.STAGES:
        b.append(f"<th colspan='{c-a+1}' class='{key}'>{E(name)} · weeks {weeks}</th>")
    b.append("</tr><tr><th>Lane</th>" + "".join(f"<th>S{s} · wk {2*s-1}-{2*s}</th>" for s in range(1, P.SPRINTS + 1)) + "</tr>")
    for lane, lname in P.LANES.items():
        b.append(f"<tr><td class='lane'>{E(lname)}</td>")
        for s in range(1, P.SPRINTS + 1):
            items = [f for f in PLANNED if f["lane"] == lane and s in f["sprints"]]
            inner = "".join(f"<div class='cellf {f['stage']}'><b>{f['id']}</b> {E(f['name'])} ({fmt(f['ai']/len(f['sprints']))}d)</div>" for f in items)
            if s >= P.QUALITY_LOOP_FROM and lane in P.QUALITY_LOOP:
                inner += f"<div class='cellf' style='background:#f3f4f6'>Quality loop ({fmt(P.QUALITY_LOOP[lane])}d)</div>"
            b.append(f"<td>{inner}<div class='small'>{fmt(half(cell[(lane, s)]))}d</div></td>")
        b.append("</tr>")
    qa_rows = {1: "Golden audio set v1; app matrix on 2 Macs", 2: "Insertion matrix on top 12 apps", 3: "Gate 1 report; permission and update tests",
               4: "Privacy tests: secure fields, zero-byte check", 5: "Billing and allowance edge cases; launch checklist", 6: "Launch-week regression; edit-learning false positives",
               7: "Windows test rig; team roles and proration", 8: "Windows app matrix; shared dictionary conflicts", 9: "Gate 4 report; agent plug-in tests",
               10: "Windows beta checklist; language clips", 11: "Meeting capture on 4 call apps", 12: "Full regression; next-plan quality baseline"}
    b.append("<tr><td class='lane'>QA: test system and release gates</td>" + "".join(f"<td>{E(qa_rows[s])}</td>" for s in range(1, P.SPRINTS + 1)) + "</tr>")
    gate_by_sprint = {g[1] // 2: g for g in P.GATES}
    b.append("<tr><td class='lane'>Gates and launches</td>")
    marks = {3: "G1 · week 6", 5: "G2 · week 10", 6: "Mac public launch · week 11", 7: "G3 · week 14", 8: "Windows closed beta · week 16", 9: "G4 · week 18", 10: "Windows public beta · week 20", 12: "Next-plan review · week 24"}
    for s in range(1, P.SPRINTS + 1):
        b.append(f"<td><b>{E(marks.get(s, ''))}</b></td>")
    b.append("</tr><tr><td class='lane'>Attention days</td>" + "".join(
        f"<td class='num'>{fmt(half(sum(cell[(l, s)] for l in P.LANES)))} of {fmt(PER_SPRINT)}</td>" for s in range(1, P.SPRINTS + 1)) + "</tr></table>")
    b.append("</div><div class='page' style='font-size:7.9px;line-height:1.24'>")
    b.append("<h1>Gates, go-to-market, bets and cut order</h1><p class='sub'>The first 10 weeks are committed scope. From gate 3 on, sequence follows evidence: revenue, retention and where we can be different.</p>")
    b.append("<h2>Gates</h2><table><tr><th style='width:28px'>Gate</th><th style='width:44px'>Week</th><th style='width:150px'>Question</th><th>What we look at</th><th style='width:260px'>If we miss, or what it changes</th></tr>")
    for g, wk, q, checks, miss in P.GATES:
        b.append(f"<tr><td><b>{g}</b></td><td>{wk}</td><td>{E(q)}</td><td><ul>{''.join('<li>' + E(c) + '</li>' for c in checks)}</ul></td><td>{E(miss)}</td></tr>")
    b.append("</table><div class='cols'><div><h2>Go-to-market by stage</h2><table><tr><th style='width:90px'>Stage</th><th style='width:90px'>Motion</th><th>What we do</th></tr>")
    for key, motion, what in P.GTM:
        b.append(f"<tr><td><span class='pill {key}'>{E(P.STAGE_NAME[key])}</span></td><td>{E(motion)}</td><td>{E(what)}</td></tr>")
    b.append("</table><h2>What we cut first if we are behind</h2><table><tr><th>Cut, in this order</th><th style='width:60px'>Days freed</th></tr>")
    for what, d in P.CUT_ORDER:
        b.append(f"<tr><td>{E(what)}</td><td class='num'>{fmt(d)}</td></tr>")
    b.append("</table><p class='small'>Never cut: the quality gates, the privacy tests, or finishing a dictation that is in progress.</p></div><div>")
    b.append("<h2>Bet menu for weeks 19 to 24 (decided at gate 4)</h2><table><tr><th>Bet</th><th>Revenue</th><th>Retention</th><th>Wedge</th><th>Evidence</th><th>Score</th><th>Days</th><th>Why</th></tr>")
    byid = {f["id"]: f for f in FEATURES}
    scored = []
    for name, fids, rev, ret, wedge, ev, note in P.BETS:
        score = 0.30 * rev + 0.30 * ret + 0.25 * wedge + 0.15 * ev
        scored.append((score, name, fids, rev, ret, wedge, ev, note))
    for score, name, fids, rev, ret, wedge, ev, note in sorted(scored, reverse=True):
        days = sum(byid[i]["ai"] for i in fids)
        b.append(f"<tr><td><b>{E(name)}</b><br><span class='small'>{', '.join(fids)}</span></td><td class='num'>{rev}</td><td class='num'>{ret}</td><td class='num'>{wedge}</td><td class='num'>{ev}</td><td class='num'><b>{score:.2f}</b></td><td class='num'>{fmt(days)}</td><td>{E(note)}</td></tr>")
    b.append("</table><p class='small'>Score = 0.30 revenue + 0.30 retention + 0.25 wedge + 0.15 evidence, each 1 to 5. Scores shown are our starting view; they are re-scored at gate 4 from interviews, retention by segment and revenue data.</p>")
    b.append("<p class='small'><b>Inputs that can re-rank the plan every week:</b> five user conversations (one per engineer and QA in rotation); ready-to-send rate by app and clip type; thumbs-down feedback by app; cancellation reasons and support tags; p95 and p99 latency per user.</p>")
    b.append("</div></div></div>")
    return page("WhisperFlow roadmap", "".join(b))


def to_pdf(html_text, name):
    BUILD.mkdir(parents=True, exist_ok=True)
    src = BUILD / f"{name}.html"
    src.write_text(html_text)
    out = DOCS / f"{name}.pdf"
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                    f"--print-to-pdf={out}", src.as_uri()], check=True, capture_output=True)
    return out


def main():
    report()
    errs = check()
    if errs:
        print("\nPLAN ERRORS:")
        for e in errs:
            print(" -", e)
        sys.exit(1)
    (DOCS / "feature-list.md").write_text(feature_list_md())
    print("wrote docs/feature-list.md")
    (DOCS / "roadmap.md").write_text(roadmap_md())
    print("wrote docs/roadmap.md")
    for name in ("feature-list.md", "roadmap.md"):
        assert "\u2014" not in (DOCS / name).read_text(), name
    if "--no-pdf" in sys.argv:
        return
    for name, text in (("feature-list", feature_list_html()), ("roadmap", roadmap_html())):
        print("wrote", to_pdf(text, name).relative_to(ROOT))
    arch = ROOT / "scripts" / "architecture.html"
    if arch.exists():
        print("wrote", to_pdf(arch.read_text(), "system-architecture").relative_to(ROOT))
    pub = ROOT / "public" / "docs"
    if pub.exists():
        for n in ("feature-list", "roadmap", "system-architecture"):
            if (DOCS / f"{n}.pdf").exists():
                (pub / f"{n}.pdf").write_bytes((DOCS / f"{n}.pdf").read_bytes())
        print("copied PDFs to public/docs")


if __name__ == "__main__":
    main()
