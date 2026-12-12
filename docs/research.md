# WhisperFlow: evidence base

Everything in the strategy, roadmap and architecture docs that is stated as a fact traces to a source here. Anything that is our own assumption is labelled "assumption" where it is used.

All pages were read on 12 Dec 2026. Company-reported numbers are marked (company). Numbers from third-party blogs with no named source are marked (unverified) and are not used to size anything.

The brief names the product "WhisperFlow". The closest live product is Wispr Flow, so "the live product" below means Wispr Flow.

## 1. What the live product is today

| Fact | Source |
|---|---|
| Two products in one app: Dictation and Notetaker. Hero line: "Don't type, just speak." | [S1] |
| Platforms: Mac, Windows, iPhone, Android. Transcription always runs in the cloud; no offline mode. | [S1], [S9], [S11] |
| Dictation features: filler removal, self-correction ("Backtrack"), spoken lists, auto punctuation, personal dictionary that learns from corrections, snippets, per-app styles (English and desktop only), 100+ languages, whisper-level speech. | [S2], [S1] |
| Developer features: recognises camelCase, snake_case and developer terms; tags files in Cursor and Windsurf chat panels; reads variable names in VS Code; dictation into Claude Code and Codex CLI. | [S6], [S7] |
| Command Mode: hold Fn+Ctrl, speak an instruction on selected text. It is off by default, sits under Settings > Experimental, is labelled beta, and needs a paid plan. In-place editing does not work on iOS. | [S3] |
| Hands-free mode is Fn+Space on Mac. Default dictation key is hold Fn. | [S7], [S4] |
| Scratchpad exists and syncs across devices. | [S5] |
| Notetaker: launched 5 Aug 2026 as "our first product beyond dictation". No bot joins; it records computer audio. Same app, same dictionary, included in every plan. Windows 15 Sep 2026, iPhone 19 Nov 2026. Meeting notes are exposed to Claude, ChatGPT and Gemini over MCP. | [S5], [S8] |
| Known issues the help centre lists: missing first words in transcriptions, weekly word limit not resetting, text insertion failing on non-QWERTY layouts, missing audio chunks on unstable mobile internet, slow-dictation service alerts. | [S10] |

## 2. Pricing and limits

| Fact | Source |
|---|---|
| Free: limited weekly dictation that resets weekly. Reviewers put the desktop cap at 2,000 words a week. At the allowance Flow slows down; at the hard cap every press is blocked until reset or upgrade. | [S12], [S13], [S4] |
| Pro: $15 per user per month, or $12 billed annually. Unlimited dictation, shared dictionary and snippets, central billing, basic usage dashboard. No seat minimum. | [S12], [S13] |
| Growth: $23 monthly or $18 annual per dictation seat; $33 or $26 with Notetaker. Adds SSO, org controls, HIPAA agreement. Enterprise is custom and adds SCIM, audit logs, device management. | [S12], [S13] |
| 14-day Pro trial with no card. Students get 3 months free then 50% off. | [S13], [S14] |
| In India the price was cut from about $12 to 300 rupees a month and conversion "jumped to levels the company had never seen in the US". India is 14% of downloads and 2% of revenue. | [S15], [S16] |
| Competitor prices: Willow $15 monthly or $12 annual; Typeless $30 monthly or $12 annual; Aqua about $10 annual; Superwhisper $8.49 monthly or $249.99 lifetime with free on-device models. | [S17], [S18], [S19], [S20] |

## 3. How the live product measures quality and speed

| Fact | Source |
|---|---|
| North-star metric: "the percentage of messages users send without making any changes to the output". Goal is a zero edit rate. Rule: "once you correct the same mistake twice, you should never have to correct it again." | [S21], [S22] |
| Voice Arena benchmark: 79.4% of dictations ready to send, first of 10 Mac apps (company-linked benchmark). Aqua self-reports 80.5%, Willow 76.5%, Superwhisper 59.8%. | [S8], [S18] |
| Latency budget: under 700 ms from the moment the user stops speaking to text appearing. Targets: speech recognition under 200 ms, language model under 200 ms, network at most 200 ms. | [S23], [S24] |
| "We measure latency on a p90 or p99 basis for each user; we don't care at all about p50." | [S25] |
| The cleanup model is a fine-tuned Llama on dedicated Baseten deployments; it must produce 100+ tokens in under 250 ms. | [S25] |
| Before its own speech model, Flow "ran several speech recognizers on each dictation and used the best result". Its own model, Canto, shipped 17 Sep 2026; Canto-2 followed on 24 Nov 2026 with average error down from 9.9% to 6.3% across 14 languages. | [S24], [S26], [S5] |
| After Canto 1: desktop users fix 13% fewer dictations; dictations slower than 1 second fell 54% on desktop. | [S24] |
| Third-party latency measurements of Flow range from 400 to 900 ms (competitor blog, not independent). | [S27] |

## 4. Usage, retention and growth (all company-reported unless marked)

| Fact | Source |
|---|---|
| About 100 dictations per user per day. After six months, 72% of a user's characters go through Flow. | [S28], [S29] |
| About 20% free-to-paid conversion, against a typical 3 to 4%. | [S28] |
| 70% retention after 12 months. | [S15] |
| 25 to 30% of users opt in to share data for training. | [S29] |
| Growth is "primarily driven by word of mouth". Around 125 new business customers a week, inbound. | [S29] |
| Each platform launch was run as its own Product Hunt launch: Mac #1 of the day and week (30 Sep 2024), Windows #1 (12 Mar 2025), iOS #2 (3 Jun 2025), Android #2 (23 Feb 2026), Notetaker #1 (5 Aug 2026). | [S30] |
| Referral: the invited user gets a 30-day Pro trial, the referrer a free month. | [S31] |
| Android waitlist: 375,000 sign-ups in under a week with no ads. | [S31] |
| In a third-party study of 507 dictation users, developers were 17% of users and 24% of dictations (third party, via an aggregator). | [S32] |
| Clay (go-to-market team): "~50%" of its GTM and revenue organisation adopted within a one-month pilot. Claimed results: 52% faster customer response times, 20% more customer calls a day, $3.08M estimated yearly savings. Method not disclosed. Jobs named: follow-up emails right after calls, Salesforce notes, Slack handoffs between demos, context dumps into ChatGPT and Claude, tasks into Asana. | [S50] |
| Clay is the only company-level case study out of six published; the other five are individuals (founders, an advisor, a developer, a podcaster, an investor). | [S53] |
| A customer CEO on the business page: "I've never seen a tool adopted this fast. In particular across both sales and eng." The team pitch is shared dictionary, shared snippets and an admin view of "adoption and ROI across the whole team". | [S46] |
| Support page: "Resolve tickets 4x faster", inside Zendesk, Intercom, Gmail and Slack, with snippet examples such as "Refund Timing" and "Password Reset". Sales page: follow-ups, Salesforce and HubSpot updates, snippets such as "After Demo" and "QBR Template". | [S51], [S52] |

## 5. How the live company got here

| Fact | Source |
|---|---|
| Founded 2021 to build a silent-speech wearable. Hardware stopped on 18 Jul 2024 and the team went from about 40 people to 5. Flow for Mac launched 30 Sep 2024, about ten weeks later. | [S31], [S30] |
| Windows followed after 5.5 months, iOS after 8, Android after 17, Notetaker after 22. | [S30] |
| Team size: 7 to 60 in the year to May 2026; about 146 by Aug 2026 (aggregator). | [S16], [S33] |
| Founder lesson from the earlier assistant: they "only ever took actions like that once every few weeks" and "only 'tested' the software, we never used it." | [S21] |
| Master plan: phase 1 reliable voice input; phase 2 voice to action, starting with "first party interactions for specific problems" that "50 people who desperately want that problem solved fall in love with"; phase 3 wearables. | [S21] |
| "Less than 1% of the code is human-written." One iOS developer runs five coding agents. "Our ML team is talking to users, building things, and shipping things themselves every week." | [S15] |
| Release cadence: about 7 releases a month. | [S34] |
| Setbacks: an early-2026 privacy backlash over what the app reads on screen, after which training was moved to a user choice; resource use of about 800 MB of memory; quality complaints after the trial. | [S35], [S4] |
| Funding: $30M (Jun 2025), $25M (Nov 2025), $280M at a $2B valuation (17 Aug 2026). | [S36] |

## 6. Platform and competitor moves

| Fact | Source |
|---|---|
| Apple shipped system-wide AI dictation in iOS 27 and macOS 27: on-device, fixes spelling, punctuation and capitalisation, needs an M3 Mac with 12 GB or more. It was off by default in the first beta. | [S37], [S38], [S39] |
| Apple began restricting third-party dictation keyboards in iOS 26.4. | [S37] |
| Google shipped Gemini-powered dictation in Gboard. | [S37] |
| Superwhisper has plugins that let coding agents (Claude Code, Codex, Cursor) ask questions and take approvals by voice, on Mac only. | [S17] |
| Coding-agent tools now ship their own voice input: Claude Code has built-in dictation (`/voice`), Cursor has dictation and voice chat, Antigravity has dictation and two-way voice. Each works only inside its own tool. | [S48], [S49] |
| No independent head-to-head accuracy benchmark exists; every published benchmark is run by a vendor. | [S17], [S20] |
| Linux is served only by Typeless and open-source tools. Handy (open source, offline) has 40,000 GitHub stars. | [S17] |

## 7. What an AI-native engineering team can and cannot do in 2026

| Fact | Source |
|---|---|
| Top-decile engineering organisations merge 2.6 pull requests per developer per week, with 45% of merged lines written by AI. The heaviest AI users reached 2.3 times their merge rate of a year earlier. | [S40] |
| Stripe merges more than 1,300 agent-written pull requests a week, each reviewed by a human, backed by more than 3 million existing tests. | [S41] |
| Across 400+ companies, 51.9% of code is AI-authored on average. | [S42] |
| What gets worse when tests and review do not keep up: bugs per developer up 54%, incidents per pull request up 243%, median time in review up 442% (22,000 developers). | [S42] |
| Agent-opened pull requests merge 79% of the time at top-decile organisations, against 92% for human ones. | [S40] |
| Token spend for the heaviest users is about $481 per developer per month. | [S40] |
| Agentic test tools author and repair web tests from plain intent and run on every pull request. None of the tools reviewed covers native desktop apps, audio hardware or OS permissions. | [S43] |

Reading: writing code is no longer the constraint. Verification is, and for this product verification means real Macs, real apps, real microphones and real users.

## Sources

- [S1] https://wisprflow.ai/
- [S2] https://wisprflow.ai/features
- [S3] https://docs.wisprflow.ai/articles/4816967992-how-to-use-command-mode
- [S4] https://zapier.com/blog/wispr-flow/
- [S5] https://wisprflow.ai/whats-new
- [S6] https://wisprflow.ai/developers
- [S7] https://wisprflow.ai/vibe-coding
- [S8] https://wisprflow.ai/notetaker and https://wisprflow.ai/lab
- [S9] https://wisprflow.ai/privacy and https://wisprflow.ai/data-controls
- [S10] https://docs.wisprflow.ai/collections/5686269587-known_issues
- [S11] https://wisprflow.ai/flow-vs-apple-dictation
- [S12] https://wisprflow.ai/pricing
- [S13] https://docs.wisprflow.ai/articles/9559327591-flow-plans-and-what-s-included and https://docs.wisprflow.ai/articles/2458545840-FAQs-for-Flow-Pro-team-and-Flow-Enterprise-plans
- [S14] https://wisprflow.ai/students
- [S15] https://analyticsindiamag.com/ai-features/inside-wisprs-obsession-with-building-voice-ai-and-pricing-it-at-300
- [S16] https://www.postbeam.ai/blog/how-wisprflow-grows
- [S17] https://agentpedia.codes/blog/best-ai-dictation-apps-wispr-flow-alternatives-2026
- [S18] https://aquavoice.com/blog/wispr-flow-alternatives (a competitor's blog)
- [S19] https://willowvoice.com/pricing and https://www.typeless.com/pricing
- [S20] https://superwhisper.com/ and https://www.digitalapplied.com/blog/ai-dictation-tools-2026-wispr-superwhisper-compared
- [S21] https://wisprflow.ai/post/the-master-plan
- [S22] https://www.computerworld.com/article/4107331/wispr-ceo-interview-post-keyboard-office.html
- [S23] https://wisprflow.ai/research/technical-challenges
- [S24] https://wisprflow.ai/canto-1-results
- [S25] https://www.baseten.co/resources/customers/wispr-flow/
- [S26] https://wisprflow.ai/canto-2
- [S27] https://willowvoice.com/blog/speech-to-text-latency-benchmark (a competitor's blog)
- [S28] https://nextplayso.substack.com/p/meet-the-startup-that-is-growing
- [S29] https://www.computerworld.com/article/4107331/wispr-ceo-interview-post-keyboard-office.html
- [S30] https://www.producthunt.com/products/wisprflow/launches
- [S31] https://okara.ai/blog/how-wispr-flow-grew
- [S32] https://www.wearetenet.com/blog/wispr-flow-statistics
- [S33] https://www.tipranks.com/private-companies/wispr-flow
- [S34] https://releases.sh/wispr-flow/overview
- [S35] https://www.eesel.ai/blog/wispr-flow-pricing and https://en.wikipedia.org/wiki/Wispr_Flow
- [S36] https://techcrunch.com/2026/08/17/wispr-raises-280m-at-2b-valuation-as-it-looks-beyond-dictation/
- [S37] https://techcrunch.com/2026/06/08/apple-introduces-systemwide-dictation
- [S38] https://macrumors.com/2026/06/22/advanced-ai-dictation-not-enabled-by-default
- [S39] https://www.macstories.net/stories/macos-27-the-macstories-review/8/
- [S40] https://linearb.io/resources/ai-engineering-productivity-gap
- [S41] https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents
- [S42] https://developertoolkit.ai/en/ladder/state-of-agentic-engineering-2026/ (aggregates DX, Faros and others)
- [S43] https://qa.tech/blog/best-agentic-qa-tools-in-2026 (a vendor's blog)
- [S44] Speech API list prices, mid-2026: Deepgram Nova-3 streaming $0.0077 per minute; AssemblyAI Universal-Streaming $0.15 per hour; OpenAI gpt-transcribe $0.0045 per minute. https://deepgram.com/pricing , https://www.assemblyai.com/pricing , https://platform.openai.com/docs/pricing (figures seen through third-party trackers; to be re-checked on the vendor pages before any contract)
- [S45] https://fortune.com/2026/08/17/wispr-2-billion-valuation-dictations-only-the-beginning/
- [S46] https://wisprflow.ai/business
- [S47] https://wisprflow.ai/accessibility
- [S48] https://code.claude.com/docs/en/voice-dictation
- [S49] https://thenewstack.io/cursor-antigravity-voice-agents/
- [S50] https://wisprflow.ai/case-study/clay
- [S51] https://wisprflow.ai/customer-support
- [S52] https://wisprflow.ai/sales
- [S53] https://wisprflow.ai/case-studies
