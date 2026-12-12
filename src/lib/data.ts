import type {
  AppKind,
  Connection,
  ToolId,
  CommandPreset,
  DictionaryEntry,
  HistoryItem,
  Invoice,
  Member,
  Note,
  Scenario,
  Settings,
  Snippet,
  StyleGroup,
} from "./types";

export const DEMO = {
  email: "founder@whisperflow.ai",
  password: "flow2026!",
  name: "Asif Newaz",
  firstName: "Asif",
  freeWeeklyWords: 2000,
  startWords: 1955,
};

export const PRICES = {
  pro: { monthly: 15, annual: 12 },
  team: { monthly: 24, annual: 20 },
};

export const STYLE_GROUP: Record<AppKind, StyleGroup> = {
  agent: "work",
  chat: "chat",
  helpdesk: "email",
  mail: "email",
  crm: "work",
};

const REFUND = "Refunds usually take 5 to 7 business days to show on your statement.";
const CAL = "Pick a time that works for you: cal.com/asif/30min";

export const SCENARIOS: Scenario[] = [
  {
    id: "agent",
    label: "Brief a coding agent",
    who: "Builders",
    app: "agent",
    appName: "Cursor",
    audioUrl: "/samples/agent-prompt.m4a",
    durationSec: 18.4,
    marks: [
      { kind: "filler", text: "um okay so" },
      { kind: "keep", text: "on the checkout page the promo code field clears itself when you go back from the payment step" },
      { kind: "retracted", text: "can you keep it in the cart store" },
      { kind: "filler", text: "actually no" },
      { kind: "keep", text: "keep it in the" },
      { kind: "term", text: "url params", to: "URL params" },
      { kind: "keep", text: "so a refresh keeps it too and" },
      { kind: "filler", text: "uh" },
      { kind: "keep", text: "add a test for it in" },
      { kind: "term", text: "checkout dot spec dot ts", to: "checkout.spec.ts" },
    ],
    output: {
      formal:
        "On the checkout page, the promo code field clears itself when you go back from the payment step. Keep it in the URL params so a refresh keeps it too, and add a test for it in `checkout.spec.ts`.",
      casual:
        "On the checkout page, the promo code field clears itself when you go back from the payment step. Keep it in the URL params so a refresh keeps it too, and add a test for it in `checkout.spec.ts`.",
      very_casual:
        "on the checkout page the promo code field clears itself when you go back from the payment step. keep it in the URL params so a refresh keeps it too, and add a test for it in `checkout.spec.ts`",
    },
  },
  {
    id: "slack",
    label: "Reply to the team",
    who: "Builders",
    app: "chat",
    appName: "Slack",
    audioUrl: "/samples/slack-update.m4a",
    durationSec: 11.5,
    marks: [
      { kind: "keep", text: "hey" },
      { kind: "filler", text: "so" },
      { kind: "keep", text: "the deploy is done" },
      { kind: "filler", text: "um" },
      { kind: "keep", text: "everything looks fine except the search page is a bit slow i'll look into it" },
      { kind: "retracted", text: "after lunch" },
      { kind: "filler", text: "no wait" },
      { kind: "keep", text: "after the standup" },
    ],
    output: {
      formal:
        "Hi all, the deploy is done. Everything looks fine except the search page, which is a bit slow. I'll look into it after the standup.",
      casual:
        "Hey, the deploy is done. Everything looks fine except the search page is a bit slow. I'll look into it after the standup.",
      very_casual:
        "hey, the deploy is done. everything looks fine except the search page is a bit slow. i'll look into it after the standup",
    },
  },
  {
    id: "support",
    label: "Answer a support ticket",
    who: "Support teams",
    app: "helpdesk",
    appName: "Zendesk",
    audioUrl: "/samples/support-reply.m4a",
    durationSec: 14,
    marks: [
      { kind: "keep", text: "hi maria thanks for reaching out" },
      { kind: "filler", text: "so" },
      { kind: "keep", text: "your refund was processed on our side yesterday" },
      { kind: "snippet", text: "refund timing", snippet: REFUND },
      { kind: "keep", text: "and if you don't see it" },
      { kind: "retracted", text: "by friday" },
      { kind: "filler", text: "sorry" },
      { kind: "keep", text: "by monday just reply here and i'll chase it" },
    ],
    output: {
      formal: `Hi Maria,\n\nThank you for reaching out. Your refund was processed on our side yesterday. ${REFUND} If you do not see it by Monday, please reply here and I will chase it.`,
      casual: `Hi Maria,\n\nThanks for reaching out. Your refund was processed on our side yesterday. ${REFUND} If you don't see it by Monday, just reply here and I'll chase it.`,
      very_casual: `Hey Maria, thanks for reaching out! Your refund went through on our side yesterday. ${REFUND} If it's not there by Monday, just reply here and I'll chase it.`,
    },
  },
  {
    id: "email",
    label: "Follow up after a demo",
    who: "Sales teams",
    app: "mail",
    appName: "Gmail",
    audioUrl: "/samples/demo-followup.m4a",
    durationSec: 14.6,
    marks: [
      { kind: "keep", text: "hi david great talking today" },
      { kind: "filler", text: "uh" },
      { kind: "keep", text: "quick recap you want a shared dictionary for your" },
      { kind: "term", text: "twelve", to: "12" },
      { kind: "keep", text: "reps" },
      { kind: "term", text: "single sign on", to: "single sign-on" },
      { kind: "keep", text: "is a must and you'd like to start a pilot in" },
      { kind: "retracted", text: "january" },
      { kind: "filler", text: "actually" },
      { kind: "keep", text: "february" },
      { kind: "snippet", text: "calendar link", snippet: CAL },
    ],
    output: {
      formal: `Hi David,\n\nThank you for your time today. A quick recap:\n\n1. You would like a shared dictionary for your 12 reps.\n2. Single sign-on is a must.\n3. You would like to start a pilot in February.\n\n${CAL}\n\nBest regards,\nAsif`,
      casual: `Hi David,\n\nGreat talking today. Quick recap:\n\n1. You want a shared dictionary for your 12 reps.\n2. Single sign-on is a must.\n3. You'd like to start a pilot in February.\n\n${CAL}\n\nBest,\nAsif`,
      very_casual: `Hey David, great talking today! Quick recap:\n\n- shared dictionary for your 12 reps\n- single sign-on is a must\n- pilot starting in February\n\n${CAL}\n\nAsif`,
    },
  },
  {
    id: "crm",
    label: "Log a call in the CRM",
    who: "Sales teams",
    app: "crm",
    appName: "Salesforce",
    audioUrl: "/samples/crm-note.m4a",
    durationSec: 15.2,
    marks: [
      { kind: "keep", text: "call with" },
      { kind: "term", text: "northwind", to: "Northwind" },
      { kind: "filler", text: "uh" },
      { kind: "term", text: "david chen", to: "David Chen" },
      { kind: "keep", text: "head of sales" },
      { kind: "term", text: "twelve", to: "12" },
      { kind: "keep", text: "reps on mac" },
      { kind: "term", text: "three", to: "3" },
      { kind: "keep", text: "on windows main pain is follow up emails after calls next step pilot starting" },
      { kind: "term", text: "february third", to: "Feb 3" },
      { kind: "keep", text: "budget is approved" },
    ],
    output: {
      formal:
        "Call with Northwind\nContact: David Chen, Head of Sales\nTeam: 12 reps on Mac, 3 on Windows\nPain: follow-up emails after calls\nNext step: pilot starting Feb 3\nBudget: approved",
      casual:
        "Call with Northwind\nContact: David Chen, Head of Sales\nTeam: 12 reps on Mac, 3 on Windows\nPain: follow-up emails after calls\nNext step: pilot starting Feb 3\nBudget: approved",
      very_casual:
        "Call with Northwind. David Chen (Head of Sales). 12 reps on Mac, 3 on Windows. Pain: follow-up emails after calls. Next: pilot Feb 3. Budget approved.",
    },
  },
];

export const COMMAND_DRAFT =
  "Hi Priya, I hope you're doing well. I just wanted to follow up on our conversation from last week regarding the pilot, because I think it would be really helpful for us to get a few things sorted out before we get started, such as who on your side will own the rollout, which teams will be included in the first group, and whether you would like us to set up single sign-on before day one or later on.";

export const COMMANDS: CommandPreset[] = [
  {
    id: "shorter",
    label: "Make this shorter and friendlier",
    spoken: "make this shorter and a bit friendlier",
    audioUrl: "/samples/command-shorter.m4a",
    result:
      "Hi Priya, hope you're well! Before the pilot starts, could we sort out three things: who owns the rollout on your side, which teams join first, and whether you want single sign-on on day one or later?",
  },
  {
    id: "bullets",
    label: "Turn it into bullet points",
    spoken: "turn it into bullet points",
    result:
      "Hi Priya,\n\nBefore the pilot starts, can we confirm:\n- Who owns the rollout on your side\n- Which teams join first\n- Single sign-on on day one, or later",
  },
  {
    id: "formal",
    label: "Make it more formal",
    spoken: "make it more formal",
    result:
      "Dear Priya,\n\nFollowing our conversation last week, I would like to confirm three points before the pilot begins: the owner of the rollout on your side, the teams included in the first group, and whether single sign-on should be configured before day one or afterwards.",
  },
  {
    id: "spanish",
    label: "Translate to Spanish",
    spoken: "translate to spanish",
    result:
      "Hola Priya, espero que estés bien. Antes de empezar el piloto, ¿podemos confirmar tres cosas: quién se encarga del despliegue en tu equipo, qué equipos entran primero y si quieres el inicio de sesión único desde el primer día o más adelante?",
  },
];

export const CAPTURE_SAMPLE = {
  audioUrl: "/samples/capture-note.m4a",
  durationSec: 7.5,
  raw: "remind me to send the pricing deck to northwind on thursday and ask priya whether they need single sign on before the pilot",
  note: {
    title: "Northwind follow-ups",
    text: "Send the pricing deck to Northwind on Thursday, and ask Priya whether they need single sign-on before the pilot.",
    tag: "Follow-up" as const,
    items: ["Send the pricing deck to Northwind (Thursday)", "Ask Priya whether they need single sign-on before the pilot"],
  },
};

export const ROLE_TERMS: Record<string, string[]> = {
  builder: ["TypeScript", "Postgres", "Vercel", "pull request", "OAuth", "Kubernetes"],
  product: ["PRD", "roadmap", "Linear", "Figma", "OKR", "NPS"],
  sales: ["HubSpot", "Salesforce", "QBR", "ARR", "MEDDIC", "Gong"],
  support: ["Zendesk", "Intercom", "CSAT", "SLA", "escalation", "macro"],
  other: ["Notion", "Google Docs", "Slack", "calendar"],
};

export const INITIAL_DICTIONARY: DictionaryEntry[] = [
  { id: "d1", term: "Northwind", soundsLike: "north wind", scope: "team", uses: 14 },
  { id: "d2", term: "David Chen", soundsLike: "david chen", scope: "personal", uses: 6 },
  { id: "d3", term: "checkout.spec.ts", soundsLike: "checkout dot spec dot ts", scope: "personal", learned: true, uses: 3 },
  { id: "d4", term: "URL params", soundsLike: "url params", scope: "personal", uses: 9 },
  { id: "d5", term: "single sign-on", soundsLike: "single sign on", scope: "team", uses: 11 },
  { id: "d6", term: "WhisperFlow", soundsLike: "whisper flow", scope: "team", uses: 40 },
];

export const INITIAL_SNIPPETS: Snippet[] = [
  { id: "s1", trigger: "refund timing", text: REFUND, scope: "team", uses: 31 },
  { id: "s2", trigger: "calendar link", text: CAL, scope: "personal", uses: 18 },
  { id: "s3", trigger: "password reset steps", text: "You can reset your password from the sign-in page: choose \"Forgot password\" and follow the link we email you. It expires after 30 minutes.", scope: "team", uses: 12 },
  { id: "s4", trigger: "bug acknowledgement", text: "Thanks for the detail. I've reproduced this and passed it to our engineers; I'll update you here as soon as there's a fix.", scope: "team", uses: 9 },
];

export const INITIAL_HISTORY: HistoryItem[] = [
  { id: "h1", at: "Today, 9:41", mode: "dictate", appName: "Slack", raw: "morning team um the release notes are in the doc please give them a read before ten", text: "Morning team, the release notes are in the doc. Please give them a read before 10.", words: 16, seconds: 6, edited: false },
  { id: "h2", at: "Today, 9:12", mode: "dictate", appName: "Cursor", raw: "uh rename the hook to use session and update the three call sites", text: "Rename the hook to `useSession` and update the three call sites.", words: 11, seconds: 5, edited: true },
  { id: "h3", at: "Yesterday, 17:55", mode: "dictate", appName: "Gmail", raw: "hi tom thanks for the intro i'd love to chat next week how does tuesday no wednesday look", text: "Hi Tom,\n\nThanks for the intro. I'd love to chat next week. How does Wednesday look?\n\nBest,\nAsif", words: 18, seconds: 7, edited: false },
  { id: "h4", at: "Yesterday, 16:20", mode: "capture", appName: "Quick Capture", raw: "idea let people pin snippets to the top", text: "Idea: let people pin snippets to the top.", words: 8, seconds: 3, edited: false },
  { id: "h5", at: "Yesterday, 11:03", mode: "command", appName: "Notion", raw: "make this a numbered list", text: "1. Draft pricing page\n2. Review with Priya\n3. Ship on Friday", words: 11, seconds: 2, edited: false },
];

export const INITIAL_NOTES: Note[] = [
  {
    id: "n1",
    at: "Yesterday, 16:20",
    title: "Pin snippets",
    text: "Idea: let people pin snippets to the top of the list.",
    tag: "Idea",
    items: [],
  },
  {
    id: "n2",
    at: "Mon, 10:05",
    title: "Standup follow-ups",
    text: "Check the search page latency and send Priya the pilot plan.",
    tag: "To-do",
    items: [
      { id: "n2a", text: "Check the search page latency", done: true },
      { id: "n2b", text: "Send Priya the pilot plan", done: false },
    ],
    sentTo: "linear",
  },
];

export const INITIAL_MEMBERS: Member[] = [
  { id: "m1", name: "Asif Newaz", email: "founder@whisperflow.ai", team: "Engineering", role: "Owner", status: "Active", dictationsPerDay: 64, hoursSaved: 9.5 },
  { id: "m2", name: "Priya Raman", email: "priya@northwind.dev", team: "Sales", role: "Admin", status: "Active", dictationsPerDay: 41, hoursSaved: 6.1 },
  { id: "m3", name: "Sam Okafor", email: "sam@northwind.dev", team: "Support", role: "Member", status: "Active", dictationsPerDay: 58, hoursSaved: 7.8 },
  { id: "m4", name: "Lena Ortiz", email: "lena@northwind.dev", team: "Success", role: "Member", status: "Active", dictationsPerDay: 22, hoursSaved: 2.9 },
  { id: "m5", name: "Tom Becker", email: "tom@northwind.dev", team: "Sales", role: "Member", status: "Invited", dictationsPerDay: 0, hoursSaved: 0 },
];

/** Numbers behind the 30-day pilot report on the Team page. Simulated. */
export const PILOT = {
  company: "Northwind",
  day: 30,
  seatsInvited: 25,
  seatsActive: 18,
  dictationsPerActiveSeat: 38,
  hoursSavedPerSeatWeek: 2.4,
  byTeam: [
    { team: "Sales", invited: 10, active: 8 },
    { team: "Support", invited: 8, active: 7 },
    { team: "Success", invited: 4, active: 2 },
    { team: "Engineering", invited: 3, active: 1 },
  ],
  topApps: [
    { app: "Gmail", share: 34 },
    { app: "Zendesk", share: 22 },
    { app: "Slack", share: 19 },
    { app: "Salesforce", share: 14 },
    { app: "Other", share: 11 },
  ],
};

export const INITIAL_INVOICES: Invoice[] = [];

export const INITIAL_SETTINGS: Settings = {
  dictateKey: "Fn",
  microphone: "MacBook Pro Microphone",
  learnFromEdits: true,
  contextAwareness: true,
  contextOffApps: ["1Password"],
  improveModel: true,
  cloudHistory: false,
  noRetention: false,
  teamPolicyLocked: false,
  sensitiveApps: ["1Password", "Keychain Access", "Banking sites"],
  styles: { chat: "casual", email: "casual", work: "casual" },
  languages: ["English"],
  autoDetectLanguage: true,
  simulateSlowVendor: false,
};

/** Linear is already connected in the demo, because note n2 was sent there. The rest connect at first send. */
export const INITIAL_CONNECTIONS: Partial<Record<ToolId, Connection>> = {
  linear: { workspace: "Northwind", target: "Engineering", at: "Dec 1, 2026" },
};

/** Tools WhisperFlow can send to. Dictation itself needs none of these. */
export const TOOLS: Record<ToolId, { name: string; site: string; purpose: string; can: string[]; cannot: string[]; workspaces: string[]; targetLabel: string; targets: string[] }> = {
  linear: {
    name: "Linear",
    site: "linear.app",
    purpose: "Turn a captured note into an issue, with its to-dos as a checklist.",
    can: ["Create issues in the team you choose", "See your team names"],
    cannot: ["Read existing issues or comments", "Change or delete anything"],
    workspaces: ["Northwind", "Personal"],
    targetLabel: "Create issues in",
    targets: ["Engineering", "Sales Ops", "Support"],
  },
  notion: {
    name: "Notion",
    site: "notion.so",
    purpose: "Add a captured note as a page in a database you pick.",
    can: ["Add pages to the database you share with WhisperFlow"],
    cannot: ["See any page you don't share", "Edit existing pages"],
    workspaces: ["Northwind", "Personal"],
    targetLabel: "Add pages to",
    targets: ["Inbox", "Meeting notes", "Ideas"],
  },
  slack: {
    name: "Slack",
    site: "slack.com",
    purpose: "Post a captured note to yourself or to a channel.",
    can: ["Post messages as you to the channel you choose", "See channel names"],
    cannot: ["Read your messages", "Post anywhere you didn't choose"],
    workspaces: ["Northwind"],
    targetLabel: "Post to",
    targets: ["A DM to yourself", "#sales-notes", "#product-ideas"],
  },
  gcal: {
    name: "Google Calendar",
    site: "calendar.google.com",
    purpose: "Title a Quick Capture with the meeting you're in, so notes are easy to find later.",
    can: ["See the titles and times of your events"],
    cannot: ["See event descriptions or attendees' details", "Create or change events"],
    workspaces: ["founder@whisperflow.ai"],
    targetLabel: "Use calendar",
    targets: ["Primary", "Work"],
  },
};

/** Apps dictation works in with no setup, and how text is put there. */
export const APPS: { name: string; kind: string; insert: "Direct" | "Paste" }[] = [
  { name: "Slack", kind: "Chat", insert: "Paste" },
  { name: "Gmail", kind: "Email", insert: "Paste" },
  { name: "Superhuman", kind: "Email", insert: "Paste" },
  { name: "Outlook", kind: "Email", insert: "Direct" },
  { name: "Zendesk", kind: "Help desk", insert: "Paste" },
  { name: "Intercom", kind: "Help desk", insert: "Paste" },
  { name: "Salesforce", kind: "CRM", insert: "Paste" },
  { name: "HubSpot", kind: "CRM", insert: "Paste" },
  { name: "Cursor", kind: "Editor", insert: "Paste" },
  { name: "VS Code", kind: "Editor", insert: "Paste" },
  { name: "Terminal", kind: "Terminal", insert: "Paste" },
  { name: "Linear", kind: "Tracker", insert: "Paste" },
  { name: "Notion", kind: "Docs", insert: "Paste" },
  { name: "Google Docs", kind: "Docs", insert: "Paste" },
  { name: "Notes", kind: "Docs", insert: "Direct" },
  { name: "Messages", kind: "Chat", insert: "Direct" },
];

export const LANGUAGES = ["English", "Bangla", "Hindi", "Spanish", "French", "German", "Arabic", "Portuguese", "Japanese", "Indonesian"];

/** Card numbers for the simulated checkout. These are the payment provider's public test numbers. */
export const TEST_CARDS = [
  { number: "4242 4242 4242 4242", result: "Succeeds", brand: "Visa" },
  { number: "4000 0025 0000 3155", result: "Asks your bank to confirm (3-D Secure)", brand: "Visa" },
  { number: "4000 0000 0000 9995", result: "Declined: insufficient funds", brand: "Visa" },
  { number: "5555 5555 5555 4444", result: "Succeeds", brand: "Mastercard" },
];
