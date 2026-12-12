export type PlanTier = "free" | "pro" | "team";
export type BillingCycle = "monthly" | "annual";

/** The kinds of app WhisperFlow formats for. Each sample scenario opens one of these. */
export type AppKind = "agent" | "chat" | "helpdesk" | "mail" | "crm";

/** Style groups, as in Settings > Style. */
export type StyleGroup = "chat" | "email" | "work";
export type StyleTone = "formal" | "casual" | "very_casual";

export type Mode = "dictate" | "command" | "capture";

export type NavSection =
  | "home"
  | "dictionary"
  | "snippets"
  | "style"
  | "notes"
  | "history"
  | "connections"
  | "team"
  | "settings"
  | "plan";

export type ToolId = "linear" | "notion" | "slack" | "gcal";

export interface Connection {
  workspace: string;
  target: string;
  at: string;
}

export interface CardOnFile {
  brand: string;
  last4: string;
  exp: string;
}

/** One piece of the raw transcript, marked with what Flow did to it. */
export type Mark =
  | { kind: "keep"; text: string }
  | { kind: "filler"; text: string }
  | { kind: "retracted"; text: string }
  | { kind: "term"; text: string; to: string }
  | { kind: "snippet"; text: string; snippet: string };

export interface Scenario {
  id: string;
  label: string;
  who: string;
  app: AppKind;
  appName: string;
  audioUrl: string;
  durationSec: number;
  marks: Mark[];
  /** Polished text for each tone of the app's style group. */
  output: Record<StyleTone, string>;
}

export interface CommandPreset {
  id: string;
  label: string;
  spoken: string;
  audioUrl?: string;
  result: string;
}

export interface DictionaryEntry {
  id: string;
  term: string;
  soundsLike: string;
  scope: "personal" | "team";
  learned?: boolean;
  uses: number;
}

export interface Snippet {
  id: string;
  trigger: string;
  text: string;
  scope: "personal" | "team";
  uses: number;
}

export interface HistoryItem {
  id: string;
  at: string;
  mode: Mode;
  appName: string;
  raw: string;
  text: string;
  words: number;
  seconds: number;
  audioUrl?: string;
  edited: boolean;
  private?: boolean;
  graceApplied?: boolean;
}

export interface Note {
  id: string;
  at: string;
  title: string;
  text: string;
  tag: "To-do" | "Idea" | "Follow-up" | "Recap";
  items: { id: string; text: string; done: boolean }[];
  sentTo?: ToolId;
}

export interface Invoice {
  id: string;
  date: string;
  description: string;
  amount: number;
  status: "Paid" | "Credit" | "Trial";
  card?: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  team: "Engineering" | "Sales" | "Support" | "Success";
  role: "Owner" | "Admin" | "Member";
  status: "Active" | "Invited";
  dictationsPerDay: number;
  hoursSaved: number;
}

export interface Settings {
  dictateKey: "Fn" | "Right Option";
  microphone: string;
  learnFromEdits: boolean;
  contextAwareness: boolean;
  contextOffApps: string[];
  improveModel: boolean;
  cloudHistory: boolean;
  noRetention: boolean;
  teamPolicyLocked: boolean;
  sensitiveApps: string[];
  styles: Record<StyleGroup, StyleTone>;
  languages: string[];
  autoDetectLanguage: boolean;
  simulateSlowVendor: boolean;
}

export interface Onboarding {
  done: boolean;
  role: "builder" | "product" | "sales" | "support" | "other" | null;
  typingWpm: number;
}
