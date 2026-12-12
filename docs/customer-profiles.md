# WhisperFlow: customer profiles and targeting

Source numbers like [S21] refer to [research.md](./research.md). Anything marked "assumption" is ours and is listed at the end with how we will test it.

## 1. The short version

- **Who comes first:** people who build software with AI agents on a Mac. Engineers, technical PMs and founders who now write long prompts, specs and replies all day.
- **Who comes next, and pays most:** the sales, support and success teams at the same companies. The only company-level case study the category leader publishes is a go-to-market team: about half of Clay's GTM and revenue organisation adopted in a one-month pilot [S50]. A customer's CEO: "I've never seen a tool adopted this fast. In particular across both sales and eng." [S46]. So we land with builders and expand to their GTM colleagues on a team plan.
- **Why builders first:** they write the most, built-in dictation fails on their vocabulary, they pay for tools by card, and they talk about tools in public. In one study developers were 17% of dictation users and 24% of dictations [S32].
- **What we sell:** speak instead of type, get text that is ready to send, in every app. The measure is the share of dictations sent with no edits, the same measure the category leader uses [S22].
- **Where we are different:** one voice layer, with one vocabulary, across every tool a person writes in. Coding-agent tools now ship their own voice input [S48], [S49], but each works only inside itself, and a working day also runs through chat, tickets, CRM, help desk, docs and email. Sharper edges (an on-device mode for code and confidential work, first-class Windows for teams, mixed-language dictation) are candidates to be chosen from interviews and gate data, not asserted here.
- **Who we do not chase yet:** regulated buyers, call centres, top-down enterprise deals, and casual mobile texting. Reasons and reopening conditions are in section 5.

## 2. How we ranked segments

Six criteria, scored 1 to 5 from the evidence. Revenue has the largest weight because sequencing is decided on revenue, retention and where we can be different. The scores are judgments; section 3 gives the evidence behind each.

| Criterion | Weight | What a 5 looks like |
|---|---|---|
| Pain frequency | 20 | Writes thousands of words a day that could be spoken |
| Need beyond built-in dictation | 15 | Free OS dictation gets their words wrong or cannot format for their tools |
| Revenue per account | 25 | Pays by card without a sales call, and brings several seats |
| Cheap to reach | 15 | Reachable through channels we already have, or through people already using us |
| Fits what we ship first | 15 | Mac, English, desktop apps |
| Retention evidence | 10 | Published evidence that they keep using it |

| Rank | Segment | Pain (20) | Need (15) | Revenue (25) | Reach (15) | Fit (15) | Retention (10) | Score |
|---|---|---|---|---|---|---|---|---|
| 1 | AI-native builders | 5 | 5 | 4 | 4 | 5 | 4 | 90 |
| 2 | Go-to-market teams: sales, support, success | 5 | 4 | 5 | 4 | 4 | 3 | 87 |
| 3 | People who need voice (RSI, ADHD, dyslexia, mobility) | 5 | 4 | 3 | 2 | 4 | 5 | 75 |
| 4 | Multilingual professionals, South Asia first | 4 | 5 | 2 | 4 | 2 | 3 | 65 |
| 5 | Students | 3 | 2 | 1 | 5 | 4 | 2 | 54 |

Score = sum of weight x score / 5.

Builders and go-to-market teams are within three points of each other. They are one motion, not two bets: builders adopt first, and the team plan carries it to the rest of the company.

Rank order is the order of marketing and roadmap focus, not the order of who may use the product. Everyone can sign up from day one.

## 3. The segments

### Rank 1. AI-native builders (the launch segment)

**Who:** software engineers working in Cursor, Claude Code, Codex or Windsurf; technical PMs writing specs and tickets; early-stage founders who live in an editor, Slack and email. On a Mac for most of the day.

**Jobs to be done**
1. When I brief a coding agent, let me talk through the context for a minute and get a clean prompt with the right file and symbol names, so the agent gets it right the first time.
2. When I move between editor, terminal, chat and tracker, let my names, symbols and snippets follow me, so I am not teaching each tool separately.
3. When I clear Slack, review comments and tickets between tasks, let me reply at speaking speed in my own tone.
4. When a thought arrives mid-task, let me capture it without leaving what I am doing, and send it to my issue tracker later.

**Evidence**
- The live product's deepest audience pages are for developers and "vibe coding"; it tags files in Cursor and Windsurf and reads variable names [S6], [S7].
- Developers over-index on usage: 17% of users, 24% of dictations [S32].
- The live company itself writes less than 1% of its code by hand and its engineers run several agents each [S15]. Prompt volume per engineer is going up, not down.

**Why they pay:** they already pay $20 or more a month for several AI tools. Pro at $15 a month ($12 billed yearly) sits at the market price [S12], [S19]. The value is time: the live product reports about 100 dictations a user a day and 72% of characters going through voice after six months [S28], [S29].

**Why they churn, and what we do about it**

| Reason | Evidence | Our answer |
|---|---|---|
| Text arrives late | The leader budgets 700 ms and manages the slowest 1% of requests [S23], [S25] | Same budget, measured at p95 and p99 per user, with a slow-dictation alert |
| Wrong names and symbols | The leader's own goal is never correcting the same thing twice [S21] | Dictionary that learns from edits, file and symbol context in editors |
| "What does it read on my screen?" | Privacy backlash in early 2026 [S35] | One plain-language data page, per-app context control, team-wide lock |
| App feels heavy | About 800 MB of memory reported for the incumbent [S35] | Small native client; memory and CPU are release gates |
| The tools they use add their own voice input | Claude Code, Cursor and Antigravity ship dictation inside their own apps [S48], [S49] | Be the layer across tools: work cleanly inside their prompt boxes and terminals, and carry vocabulary and snippets everywhere else. We watch share of dictations by app to see this effect early |
| Built-in dictation is good enough | Apple's macOS 27 dictation fixes punctuation and spelling on device [S37] | Compete on names, formatting for the target app, snippets, commands and cross-device memory, which the built-in does not do |

**How we reach them:** founder demos on X and in agent-coding communities, a launch on Product Hunt for each platform (the leader did five such launches [S30]), a referral that gives a month to both sides [S31], and a "share my week" stats card.

### Rank 2. Go-to-market teams: sales, support and success (the revenue segment)

**Who:** account executives, solutions engineers, support agents and customer success managers, at first in the same tech companies where our builders work. They live in Gmail or Superhuman, Slack, Salesforce or HubSpot, Zendesk or Intercom, and now in ChatGPT and Claude.

**Jobs to be done** (taken from the jobs the Clay case study and the leader's sales and support pages describe [S50], [S51], [S52])
1. Right after a call, let me speak the follow-up email and the CRM note while the details are fresh, instead of typing them between meetings.
2. When I answer a ticket, let me say the answer and drop in our standard blocks (refund timing, password reset, bug acknowledgement) by name.
3. When I prepare a deck, a proposal or a playbook, let me brain-dump the context into an AI tool at speaking speed.
4. Across the team, keep product, plan and customer names spelled the same.

**Evidence**
- Clay: "~50%" of its GTM and revenue organisation adopted within a one-month pilot; the case study claims 52% faster customer response times, 20% more customer calls a day and $3.08M estimated yearly savings. The method behind these numbers is not disclosed, so we use them as direction, not as a benchmark [S50].
- Clay is the only company-level case study out of six the leader publishes; the other five are individuals [S53].
- The leader's team pages are built around this buyer: shared dictionary, shared snippets with support and sales examples, an admin view of "adoption and ROI across the whole team" [S46], [S51], [S52].
- The leader gets about 125 inbound business customers a week [S29].

**Why they pay:** time goes straight into calls and replies, which their managers measure. The buyer is a team lead with a card, the unit is a team plan ($24 a seat, $20 yearly), and one pilot brings many seats.

**Why they churn, and what we do about it**

| Reason | Our answer |
|---|---|
| Output sounds like a robot to a customer | Styles per kind of app; formal for email, plain for chat; never add content |
| Customer and product names wrong | Shared team dictionary, seeded in the first week of a pilot |
| The manager cannot see the value | Team adoption and time-saved report, with no transcripts in it |
| Half the team is on Windows | Windows closed beta at week 16 and public beta at week 20. How many are on Windows is assumption A4, measured from the waitlist and the first pilots, not guessed |
| Customer data in their messages | Team data policy lock: training off and no-retention on for every seat |

**How we reach them:** inside companies where three or more builders already pay, offer a 30-day team pilot for the sales or support team, with a starter snippet pack and an adoption report at day 30. This is the motion the Clay numbers describe.

### Rank 3. People who need voice

**Who:** knowledge workers with repetitive strain injury, arthritis, tremor or limited mobility, and people with ADHD or dyslexia for whom typing is the bottleneck.

**Jobs to be done:** write a full working day without the keyboard hurting me; get my thoughts down in order without fighting spelling.

**Evidence:** the live product's founders name these users when asked who loves it [S45], and its accessibility page carries four named testimonials [S47]. None of the six published case studies is about them [S53].

**Why rank 3:** the need is the strongest of any segment and we expect the best retention (assumption A3), but revenue is one seat at a time and they are spread across many small communities. Rank is about where marketing and roadmap focus goes, not about whether we serve them well.

**How we treat them:** served from day one (hands-free dictation via Fn+Space, re-insert of the last dictation, a standing discount; whole-app voice control becomes Stage 4 work if Gate 3 retention supports it), featured with consent, and given their own interview slot every fortnight. Any reliability gap hurts them most, because they cannot fall back to typing.

### Rank 4. Multilingual professionals, South Asia first

**Who:** people who think in one language (or mix two, such as Hindi-English or Bangla-English) and write for work in English.

**Evidence:** India is the leader's second-largest market; a local price of 300 rupees a month lifted conversion sharply, but India is 14% of downloads and 2% of revenue [S15], [S16]. Mixed-language speech is called out by the leader's CTO as something "almost no" speech models handle well [S23].

**Why rank 4:** strong need and cheap reach, but low revenue per user and it depends on speech quality we do not control yet. We run it as a pricing and language experiment after launch, not as a build stream.

### Rank 5. Students

Large, easy to reach, low willingness to pay. They get a discount after launch and no roadmap time.

## 4. Pricing in one table

| Plan | Price | Why |
|---|---|---|
| Free | 2,000 words a week on desktop | Enough to form the habit; matches what users already expect in this category [S4], [S17] |
| Pro trial | 14 days, no card | The category norm [S13]; lets heavy users feel "unlimited" before the cap bites |
| Pro | $15 a month, or $12 a month billed yearly | Market price [S12], [S19]. We compete on quality, not on being cheapest |
| Team | $24 a seat monthly, $20 billed yearly | Shared dictionary and snippets, admin, one invoice. The leader's comparable tier is $23 and $18 [S12] |
| Local pricing | Tested after launch in South Asia | Evidence of a large conversion lift [S15] |

At the cap we finish the dictation in progress and then block, with the user's own time-saved numbers on the upgrade screen. The leader slows and then blocks [S13]; cutting someone off mid-sentence is the one thing we will not do.

## 5. Who we are not targeting now

| Segment | Why it is tempting | Why not now | What would reopen it |
|---|---|---|---|
| Healthcare and legal buyers | High price per seat; the leader signs hospital agreements on its upper tiers [S12] | Needs audits and contracts that would take a five-person team out for months | Ten or more inbound requests from one vertical. We keep a no-retention path and vendor terms that make this possible later |
| Top-down enterprise (single sign-on, device management first) | Large contracts | Procurement before product pull is a services business | Three or more paying teams of 20+ asking for the same control |
| Call centres and outsourced support | Seat volume | Telephony, supervisors and service-level penalties are a different product | Not planned |
| Casual mobile texting | Download numbers | Free keyboards are good enough for ten-word messages; Apple has been tightening what third-party keyboards can do [S37] | Desktop users asking for a phone companion in interviews (we expect this) |
| Meeting-notes buyers as the way in | Big search demand | Meeting notes is an expansion for people who already dictate with us, not our entry point. The leader added it 22 months in [S30] | On the bet menu for weeks 19 to 24; see the roadmap |

## 6. How we will know we are right

In weeks 1 and 2, before most code is written:
- 20 interviews: 10 builders, 6 people in sales, support or success, 4 people who need voice. Half must be current users of a dictation product.
- Questions we need answered: what did you write today and where; what did you last dictate and what went wrong; what would make you stop; what do you pay for now.
- Then every week: 5 user conversations, owned by a named engineer in rotation, summarised in one page for the Monday planning meeting. The leader's own team works this way [S15].

We change the ranking if, after 20 interviews, 30 alpha design partners, and the closed-beta cohort:
- fewer than 40% of builders say they would be "very disappointed" to lose the product by gate 2 (above gate 1's 10-of-30 alpha floor, which only clears widening into closed beta), or
- another segment shows week-4 retention at least 10 points higher than builders (first read at gate 3 on closed-beta users, confirmed week 16 on the launch cohort), or
- early team pilots reach 40% of invited seats active (day-14 read at week 18, day-30 read at week 22) while builder retention lags its bar, in which case go-to-market teams become the lead segment.

## 7. Assumptions

| ID | Assumption | Test | By |
|---|---|---|---|
| A1 | Builders dictate at least 1,500 words on an active day | Alpha telemetry | Week 6 |
| A2 | At least 60% of dictations are sent with no edits at gate 1 (alpha), and 70% at gate 2 to clear public launch (78% by week 24) | On-device edit detection | Weeks 6 and 10 |
| A3 | People who need voice retain better than any other segment | Cohort retention by self-declared reason for use | Weeks 14 (closed beta) and 16 (launch cohort) |
| A4 | Share of sales and support seats on Windows in companies where our builders work (unknown today) | Waitlist operating-system field and the first pilots | Week 8 |
| A6 | A 30-day team pilot reaches 40% of invited seats active (Clay reports about 50% in a one-month pilot [S50]) | Pilot report (day-14 early read at week 18 on week-15 manual pilots; day-30 read and conversion at week 22) | Weeks 18 and 22 |
| A5 | 8% or more of active free users start paying within 30 days (the leader reports about 20% [S28]; we plan on less than half of that) | Billing data: first read at week 14 on closed-beta users (billing opened in week 9), confirmed at week 16 on the week-11 launch cohort | Weeks 14 and 16 |
