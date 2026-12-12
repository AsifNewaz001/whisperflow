"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  DEMO,
  INITIAL_CONNECTIONS,
  INITIAL_DICTIONARY,
  INITIAL_HISTORY,
  INITIAL_INVOICES,
  INITIAL_MEMBERS,
  INITIAL_NOTES,
  INITIAL_SETTINGS,
  INITIAL_SNIPPETS,
  PRICES,
  ROLE_TERMS,
} from "../lib/data";
import type {
  BillingCycle,
  CardOnFile,
  Connection,
  ToolId,
  DictionaryEntry,
  Mode,
  HistoryItem,
  Invoice,
  Member,
  NavSection,
  Note,
  Onboarding,
  PlanTier,
  Settings,
  Snippet,
} from "../lib/types";

const STORAGE_KEY = "whisperflow_prototype_v3";

export interface Toast {
  id: string;
  title: string;
  detail?: string;
  action?: { label: string; run: () => void };
}

interface Paywall {
  open: boolean;
  reason: "grace" | "blocked";
  words?: number;
}

type Persona = "free_near_cap" | "pro" | "team_admin" | "trial_day12" | "trial_ended";

interface Store {
  ready: boolean;
  authed: boolean;
  email: string;
  login: (email: string, withOnboarding: boolean) => void;
  logout: () => void;

  nav: NavSection;
  setNav: (n: NavSection) => void;
  homeMode: Mode;
  setHomeMode: (m: Mode) => void;
  showTour: boolean;
  setShowTour: (v: boolean) => void;

  onboarding: Onboarding;
  showOnboarding: boolean;
  setShowOnboarding: (v: boolean) => void;
  finishOnboarding: (role: Onboarding["role"], typingWpm: number) => void;

  plan: PlanTier;
  cycle: BillingCycle;
  setCycle: (c: BillingCycle) => void;
  trialDaysLeft: number | null;
  startTrial: () => void;
  words: number;
  limit: number;
  setWords: (n: number) => void;
  paywall: Paywall;
  closePaywall: () => void;
  openPaywall: (reason: Paywall["reason"]) => void;
  paused: boolean;
  discount: boolean;
  checkout: (p: { plan: "pro" | "team"; cycle: BillingCycle; seats: number; card: CardOnFile; promo?: string }) => number;
  checkoutSession: { plan: "pro" | "team"; seats: number } | null;
  startCheckout: (plan: "pro" | "team", seats?: number) => void;
  closeCheckout: () => void;
  card: CardOnFile | null;
  setCard: (c: CardOnFile) => void;
  resumePlan: () => void;
  endTrialToFree: () => void;
  connections: Partial<Record<ToolId, Connection>>;
  connect: (tool: ToolId, workspace: string, target: string) => void;
  disconnect: (tool: ToolId) => void;
  connectFlow: { tool: ToolId; noteId?: string } | null;
  openConnect: (tool: ToolId, noteId?: string) => void;
  closeConnect: () => void;
  applyOffer: (offer: "pause" | "discount" | "cancel") => void;
  invoices: Invoice[];

  dictionary: DictionaryEntry[];
  addWord: (e: Omit<DictionaryEntry, "id" | "uses">) => void;
  removeWord: (id: string) => void;
  snippets: Snippet[];
  addSnippet: (s: Omit<Snippet, "id" | "uses">) => void;
  removeSnippet: (id: string) => void;

  history: HistoryItem[];
  record: (item: Omit<HistoryItem, "id" | "at">) => { allowed: boolean; id: string | null; grace: boolean };
  markEdited: (id: string) => void;
  deleteHistory: (id: string) => void;
  clearHistory: () => void;

  notes: Note[];
  addNote: (n: Omit<Note, "id" | "at">) => void;
  toggleItem: (noteId: string, itemId: string) => void;
  sendNote: (noteId: string, to: ToolId) => void;
  deleteNote: (id: string) => void;

  members: Member[];
  invite: (name: string, email: string, team: Member["team"]) => void;
  removeMember: (id: string) => void;

  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;

  setPersona: (p: Persona) => void;
  resetDemo: () => void;

  toasts: Toast[];
  toast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
}

const Ctx = createContext<Store | null>(null);

const uid = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
const today = () =>
  new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export function WhisperFlowProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState(DEMO.email);
  const [nav, setNav] = useState<NavSection>("home");
  const [homeMode, setHomeMode] = useState<Mode>("dictate");
  const [showTour, setShowTour] = useState(false);
  const [onboarding, setOnboarding] = useState<Onboarding>({ done: false, role: null, typingWpm: 45 });
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [plan, setPlan] = useState<PlanTier>("free");
  const [cycle, setCycle] = useState<BillingCycle>("annual");
  const [trialDaysLeft, setTrialDaysLeft] = useState<number | null>(null);
  const [words, setWords] = useState(DEMO.startWords);
  const [paywall, setPaywall] = useState<Paywall>({ open: false, reason: "grace" });
  const [paused, setPaused] = useState(false);
  const [discount, setDiscount] = useState(false);
  const [card, setCardState] = useState<CardOnFile | null>(null);
  const [checkoutSession, setCheckoutSession] = useState<Store["checkoutSession"]>(null);
  const [connections, setConnections] = useState<Store["connections"]>(INITIAL_CONNECTIONS);
  const [connectFlow, setConnectFlow] = useState<Store["connectFlow"]>(null);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [dictionary, setDictionary] = useState(INITIAL_DICTIONARY);
  const [snippets, setSnippets] = useState(INITIAL_SNIPPETS);
  const [history, setHistory] = useState(INITIAL_HISTORY);
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const limit = DEMO.freeWeeklyWords;

  // Restore after mount: the page is prerendered without window, so this effect has to set state.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        setAuthed(!!s.authed);
        if (s.email) setEmail(s.email);
        if (s.onboarding) setOnboarding(s.onboarding);
        if (s.plan) setPlan(s.plan);
        if (s.cycle) setCycle(s.cycle);
        if (s.trialDaysLeft !== undefined) setTrialDaysLeft(s.trialDaysLeft);
        if (typeof s.words === "number") setWords(s.words);
        if (s.paused !== undefined) setPaused(s.paused);
        if (s.discount !== undefined) setDiscount(s.discount);
        if (s.card) setCardState(s.card);
        if (s.connections) setConnections(s.connections);
        if (s.invoices) setInvoices(s.invoices);
        if (s.dictionary) setDictionary(s.dictionary);
        if (s.snippets) setSnippets(s.snippets);
        if (s.history) setHistory(s.history);
        if (s.notes) setNotes(s.notes);
        if (s.members) setMembers(s.members);
        if (s.settings) setSettings({ ...INITIAL_SETTINGS, ...s.settings });
      }
    } catch {
      // Corrupt storage: start from the defaults.
    }
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return;
    const snapshot = { authed, email, onboarding, plan, cycle, trialDaysLeft, words, paused, discount, card, connections, invoices, dictionary, snippets, history, notes, members, settings };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Storage full or blocked: the demo still works for this session.
    }
  }, [ready, authed, email, onboarding, plan, cycle, trialDaysLeft, words, paused, discount, card, connections, invoices, dictionary, snippets, history, notes, members, settings]);

  const dismissToast = (id: string) => setToasts((t) => t.filter((x) => x.id !== id));
  const toast = (t: Omit<Toast, "id">) => {
    const id = uid("t");
    setToasts((prev) => [...prev.slice(-2), { ...t, id }]);
    setTimeout(() => dismissToast(id), t.action ? 7000 : 4200);
  };

  const login = (e: string, withOnboarding: boolean) => {
    setEmail(e);
    setAuthed(true);
    setNav("home");
    if (withOnboarding || !onboarding.done) setShowOnboarding(true);
  };
  const logout = () => setAuthed(false);

  const finishOnboarding = (role: Onboarding["role"], typingWpm: number) => {
    setOnboarding({ done: true, role, typingWpm });
    setShowOnboarding(false);
    const terms = role ? ROLE_TERMS[role] ?? [] : [];
    const fresh = terms.filter((t) => !dictionary.some((d) => d.term.toLowerCase() === t.toLowerCase()));
    if (fresh.length) {
      setDictionary((d) => [...fresh.map((t) => ({ id: uid("d"), term: t, soundsLike: "", scope: "personal" as const, uses: 0 })), ...d]);
    }
    toast({ title: "You're set up", detail: fresh.length ? `Added ${fresh.length} words for your role to your dictionary.` : "Hold Fn anywhere to dictate." });
  };

  const startTrial = () => {
    setPlan("pro");
    setTrialDaysLeft(14);
    setPaywall((p) => ({ ...p, open: false }));
    setInvoices((i) => [{ id: uid("inv"), date: today(), description: "Pro trial, 14 days", amount: 0, status: "Trial" }, ...i]);
    toast({ title: "Pro trial started", detail: "14 days of unlimited dictation. No card needed." });
  };

  const checkout: Store["checkout"] = ({ plan: p, cycle: c, seats, card: paidWith, promo }) => {
    const unit = PRICES[p][c];
    const months = c === "annual" ? 12 : 1;
    let amount = unit * months * (p === "team" ? seats : 1);
    const promoOk = promo?.trim().toUpperCase() === "FOUNDER20";
    if (promoOk) amount = Math.round(amount * 0.8 * 100) / 100;
    setPlan(p);
    setCycle(c);
    setTrialDaysLeft(null);
    setPaused(false);
    setPaywall((x) => ({ ...x, open: false }));
    setInvoices((i) => [
      {
        id: uid("inv"),
        date: today(),
        description: `${p === "pro" ? "Pro" : `Team, ${seats} seats`}, ${c === "annual" ? "yearly" : "monthly"}${promoOk ? ", FOUNDER20 (20% off)" : ""}`,
        amount,
        status: "Paid",
        card: paidWith.last4,
      },
      ...i,
    ]);
    setCardState(paidWith);
    toast({ title: `You're on ${p === "pro" ? "Pro" : "Team"}`, detail: `Paid $${amount.toFixed(2)} with ${paidWith.brand} ending ${paidWith.last4}. Your receipt is in Plan.` });
    return amount;
  };

  const applyOffer: Store["applyOffer"] = (offer) => {
    if (offer === "pause") {
      setPaused(true);
      toast({ title: "Subscription paused for 30 days", detail: "Nothing is charged until it resumes. Your words and history stay." });
    } else if (offer === "discount") {
      setDiscount(true);
      setInvoices((i) => [{ id: uid("inv"), date: today(), description: "Next 3 months at 50% off", amount: -22.5, status: "Credit" }, ...i]);
      toast({ title: "50% off for the next 3 months", detail: "Applied to your next invoices." });
    } else {
      setPlan("free");
      setTrialDaysLeft(null);
      setPaused(false);
      toast({ title: "Moved to Free", detail: "Your dictionary, snippets and history are kept." });
    }
  };

  const record: Store["record"] = (item) => {
    if (plan === "free" && words >= limit) {
      setPaywall({ open: true, reason: "blocked" });
      return { allowed: false, id: null, grace: false };
    }
    const priv = settings.noRetention || settings.teamPolicyLocked;
    const crossed = plan === "free" && words + item.words >= limit;
    const id = uid("h");
    setWords((w) => w + item.words);
    setHistory((h) => [
      {
        ...item,
        id,
        at: "Just now",
        private: priv,
        audioUrl: priv ? undefined : item.audioUrl,
        raw: priv ? "" : item.raw,
        graceApplied: crossed,
      },
      ...h,
    ]);
    if (crossed) setTimeout(() => setPaywall({ open: true, reason: "grace", words: item.words }), 900);
    return { allowed: true, id, grace: crossed };
  };

  const markEdited = (id: string) => setHistory((h) => h.map((x) => (x.id === id ? { ...x, edited: true } : x)));

  const addWord: Store["addWord"] = (e) => {
    setDictionary((d) => [{ ...e, id: uid("d"), uses: 0 }, ...d]);
  };

  const sendNote: Store["sendNote"] = (noteId, to) => {
    const c = connections[to];
    if (!c) {
      setConnectFlow({ tool: to, noteId });
      return;
    }
    setNotes((n) => n.map((x) => (x.id === noteId ? { ...x, sentTo: to } : x)));
    toast({
      title: to === "linear" ? "Issue created in Linear" : to === "notion" ? "Page added in Notion" : "Posted to Slack",
      detail: to === "linear" ? `ENG-482 in ${c.target}, with the to-dos as a checklist.` : to === "notion" ? `Added to ${c.target}.` : `Sent to ${c.target}.`,
    });
  };

  const connect: Store["connect"] = (tool, workspace, target) => {
    setConnections((c) => ({ ...c, [tool]: { workspace, target, at: today() } }));
    const pending = connectFlow?.tool === tool ? connectFlow.noteId : undefined;
    setConnectFlow(null);
    if (pending) {
      setNotes((n) => n.map((x) => (x.id === pending ? { ...x, sentTo: tool } : x)));
      toast({ title: "Connected and sent", detail: `Your note went to ${target}. Next time it's one click.` });
    } else {
      toast({ title: "Connected", detail: `${workspace} · ${target}` });
    }
  };

  const disconnect: Store["disconnect"] = (tool) => {
    setConnections((c) => Object.fromEntries(Object.entries(c).filter(([k]) => k !== tool)));
    toast({ title: "Disconnected", detail: "WhisperFlow can no longer send there. Notes already sent are unchanged." });
  };

  const invite: Store["invite"] = (name, mail, team) => {
    setMembers((m) => [...m, { id: uid("m"), name, email: mail, team, role: "Member", status: "Invited", dictationsPerDay: 0, hoursSaved: 0 }]);
    toast({ title: `Invited ${name}`, detail: plan === "team" ? "A seat is added and prorated on the next invoice." : "They join your pilot with no card needed." });
  };

  const setPersona = (p: Persona) => {
    setPaywall((x) => ({ ...x, open: false }));
    if (p === "trial_day12" || p === "trial_ended") {
      setInvoices((i) => (i.some((x) => x.status === "Trial") ? i : [{ id: uid("inv"), date: today(), description: "Pro trial, 14 days", amount: 0, status: "Trial" }, ...i]));
    }
    if (p === "free_near_cap") {
      setPlan("free");
      setTrialDaysLeft(null);
      setWords(DEMO.startWords);
      toast({ title: "Free plan, 1,955 of 2,000 words used", detail: "Your next dictation crosses the weekly cap." });
    } else if (p === "pro") {
      setPlan("pro");
      setTrialDaysLeft(null);
      toast({ title: "Pro plan", detail: "Unlimited dictation and Command Mode." });
    } else if (p === "trial_day12") {
      setPlan("pro");
      setTrialDaysLeft(2);
      setNav("home");
      toast({ title: "Pro trial, day 12", detail: "Two days left. See the reminder at the top." });
    } else if (p === "trial_ended") {
      setPlan("pro");
      setTrialDaysLeft(0);
    } else {
      setPlan("team");
      setTrialDaysLeft(null);
      setNav("team");
      toast({ title: "Team admin", detail: "Showing the Northwind pilot." });
    }
  };

  const resetDemo = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  const value: Store = {
    ready,
    authed,
    email,
    login,
    logout,
    nav,
    setNav,
    homeMode,
    setHomeMode,
    showTour,
    setShowTour,
    onboarding,
    showOnboarding,
    setShowOnboarding,
    finishOnboarding,
    plan,
    cycle,
    setCycle,
    trialDaysLeft,
    startTrial,
    words,
    limit,
    setWords,
    paywall,
    closePaywall: () => setPaywall((p) => ({ ...p, open: false })),
    openPaywall: (reason) => setPaywall({ open: true, reason }),
    paused,
    discount,
    checkout,
    checkoutSession,
    startCheckout: (pl, seats = 5) => {
      setPaywall((x) => ({ ...x, open: false }));
      setCheckoutSession({ plan: pl, seats });
    },
    closeCheckout: () => setCheckoutSession(null),
    card,
    setCard: (c) => {
      setCardState(c);
      toast({ title: "Card updated", detail: `${c.brand} ending ${c.last4} will be charged from your next invoice.` });
    },
    resumePlan: () => {
      setPaused(false);
      toast({ title: "Welcome back", detail: "Your plan is active again. You're billed from today." });
    },
    endTrialToFree: () => {
      setPlan("free");
      setTrialDaysLeft(null);
      toast({ title: "You're on Free", detail: "2,000 words a week. Your dictionary, snippets and history are all still here." });
    },
    connections,
    connect,
    disconnect,
    connectFlow,
    openConnect: (tool, noteId) => setConnectFlow({ tool, noteId }),
    closeConnect: () => setConnectFlow(null),
    applyOffer,
    invoices,
    dictionary,
    addWord,
    removeWord: (id) => setDictionary((d) => d.filter((x) => x.id !== id)),
    snippets,
    addSnippet: (s) => setSnippets((x) => [{ ...s, id: uid("s"), uses: 0 }, ...x]),
    removeSnippet: (id) => setSnippets((x) => x.filter((s) => s.id !== id)),
    history,
    record,
    markEdited,
    deleteHistory: (id) => setHistory((h) => h.filter((x) => x.id !== id)),
    clearHistory: () => {
      setHistory([]);
      toast({ title: "History deleted", detail: settings.cloudHistory ? "Removed from this Mac and from your cloud history." : "Removed from this Mac." });
    },
    notes,
    addNote: (n) => setNotes((x) => [{ ...n, id: uid("n"), at: "Just now" }, ...x]),
    toggleItem: (noteId, itemId) =>
      setNotes((x) => x.map((n) => (n.id === noteId ? { ...n, items: n.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)) } : n))),
    sendNote,
    deleteNote: (id) => setNotes((x) => x.filter((n) => n.id !== id)),
    members,
    invite,
    removeMember: (id) => setMembers((m) => m.filter((x) => x.id !== id)),
    settings,
    updateSettings: (patch) => setSettings((s) => ({ ...s, ...patch })),
    setPersona,
    resetDemo,
    toasts,
    toast,
    dismissToast,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFlow() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFlow must be used inside WhisperFlowProvider");
  return v;
}
