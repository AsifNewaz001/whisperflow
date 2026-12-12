"use client";

import React from "react";
import { BookA, Clock3, Compass, Feather, LogOut, Mic, NotebookPen, Plug, Quote, Settings, Users, Wallet, X } from "lucide-react";
import { useFlow } from "../context/WhisperFlowContext";
import { DEMO } from "../lib/data";
import type { NavSection } from "../lib/types";
import { Badge, Button, cx, Logo, Meter, Modal } from "./ui";
import { HomeView } from "./home/HomeView";
import { DictionaryView, SnippetsView, StyleView } from "./LibraryViews";
import { NotesView } from "./NotesView";
import { HistoryView } from "./HistoryView";
import { TeamView } from "./TeamView";
import { SettingsView } from "./SettingsView";
import { PlanView } from "./PlanView";
import { Onboarding } from "./Onboarding";
import { TourDrawer } from "./TourDrawer";
import { ConnectionsView, ConnectModal } from "./ConnectionsView";
import { HostedCheckout } from "./HostedCheckout";

const NAV: { id: NavSection; label: string; icon: React.ElementType; group: string }[] = [
  { id: "home", label: "Try it", icon: Mic, group: "Use" },
  { id: "notes", label: "Notes", icon: NotebookPen, group: "Use" },
  { id: "history", label: "History", icon: Clock3, group: "Use" },
  { id: "dictionary", label: "Dictionary", icon: BookA, group: "Make it yours" },
  { id: "snippets", label: "Snippets", icon: Quote, group: "Make it yours" },
  { id: "style", label: "Style", icon: Feather, group: "Make it yours" },
  { id: "connections", label: "Connections", icon: Plug, group: "Make it yours" },
  { id: "team", label: "Team", icon: Users, group: "Account" },
  { id: "plan", label: "Plan", icon: Wallet, group: "Account" },
  { id: "settings", label: "Settings", icon: Settings, group: "Account" },
];

export function AppShell() {
  const f = useFlow();
  const groups = Array.from(new Set(NAV.map((n) => n.group)));
  const free = f.plan === "free";
  const over = free && f.words >= f.limit;

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[244px] shrink-0 flex-col border-r border-line bg-paper-2/70 px-4 py-5">
        <div className="flex items-center gap-2.5 px-2">
          <Logo />
          <span className="font-display text-[24px] leading-none">WhisperFlow</span>
        </div>

        <nav className="mt-8 flex-1 space-y-6 overflow-y-auto scroll-thin">
          {groups.map((g) => (
            <div key={g}>
              <div className="px-2.5 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[.14em] text-ink-3">{g}</div>
              {NAV.filter((n) => n.group === g).map((n) => {
                const Icon = n.icon;
                const on = f.nav === n.id;
                return (
                  <button
                    key={n.id}
                    onClick={() => f.setNav(n.id)}
                    className={cx(
                      "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[14px] transition-colors",
                      on ? "bg-card font-medium text-ink shadow-[0_1px_2px_rgba(28,26,23,.08)]" : "text-ink-2 hover:bg-paper-3/60"
                    )}
                  >
                    <Icon className={cx("h-[17px] w-[17px]", on ? "text-vermilion" : "text-ink-3")} strokeWidth={1.8} />
                    {n.label}
                    {n.id === "notes" && f.notes.length > 0 && <span className="ml-auto font-mono text-[11px] text-ink-3">{f.notes.length}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="space-y-3 border-t border-line pt-4">
          {free ? (
            <button onClick={() => f.setNav("plan")} className="block w-full rounded-2xl border border-line bg-card p-3.5 text-left">
              <div className="flex items-baseline justify-between text-[12.5px]">
                <span className="font-medium">Free this week</span>
                <span className={cx("font-mono text-[11.5px]", over ? "text-vermilion" : "text-ink-3")}>
                  {f.words.toLocaleString()} / {f.limit.toLocaleString()}
                </span>
              </div>
              <div className="mt-2">
                <Meter value={f.words} max={f.limit} tone={f.words / f.limit > 0.85 ? "accent" : "ink"} />
              </div>
              <div className="mt-2 text-[11.5px] text-ink-3">{over ? "Resets Monday. Upgrade for unlimited." : "Words reset every Monday."}</div>
            </button>
          ) : (
            <button onClick={() => f.setNav("plan")} className="flex w-full items-center justify-between rounded-2xl border border-line bg-card px-3.5 py-3 text-[13px]">
              <span className="font-medium">{f.plan === "pro" ? "Pro" : "Team"}</span>
              {f.trialDaysLeft !== null ? <Badge tone="ochre">{f.trialDaysLeft === 0 ? "Trial ended" : `Trial · ${f.trialDaysLeft === 1 ? "1 day" : `${f.trialDaysLeft} days`} left`}</Badge> : f.paused ? <Badge>Paused</Badge> : <Badge tone="moss">Unlimited</Badge>}
            </button>
          )}
          <button onClick={() => f.setShowTour(true)} className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-[13px] text-ink-2 hover:bg-paper-3/60">
            <Compass className="h-4 w-4 text-ink-3" /> Reviewer guide
          </button>
          <div className="flex items-center gap-2.5 px-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink font-display text-[15px] text-paper">{DEMO.name[0]}</div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium">{DEMO.name}</div>
              <div className="truncate text-[11.5px] text-ink-3">{f.email}</div>
            </div>
            <button aria-label="Sign out" onClick={f.logout} className="rounded-lg p-1.5 text-ink-3 hover:bg-paper-3 hover:text-ink">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-10 pb-16 pt-10">
        <TrialBanner />
        <div className="mx-auto max-w-[1180px]" key={f.nav}>
          {f.nav === "home" && <HomeView />}
          {f.nav === "notes" && <NotesView />}
          {f.nav === "history" && <HistoryView />}
          {f.nav === "dictionary" && <DictionaryView />}
          {f.nav === "snippets" && <SnippetsView />}
          {f.nav === "style" && <StyleView />}
          {f.nav === "connections" && <ConnectionsView />}
          {f.nav === "team" && <TeamView />}
          {f.nav === "plan" && <PlanView />}
          {f.nav === "settings" && <SettingsView />}
        </div>
      </main>

      <Paywall />
      <TrialEnded />
      <ConnectModal />
      <HostedCheckout />
      <Onboarding />
      <TourDrawer />
      <Toasts />
    </div>
  );
}

function Paywall() {
  const f = useFlow();
  const p = f.paywall;
  const minutes = Math.round((f.limit / 150 - f.limit / Math.max(20, f.onboarding.typingWpm)) * -1);
  return (
    <Modal open={p.open} onClose={f.closePaywall} width={540}>
      <div className="text-center">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-vermilion-soft text-vermilion">
          <Mic className="h-5 w-5" />
        </div>
        {p.reason === "grace" ? (
          <>
            <h2 className="font-display text-[34px] leading-tight">We finished your sentence.</h2>
            <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink-2">
              That dictation took you past this week&apos;s 2,000 free words, so we inserted all {p.words} words first. The free plan pauses until Monday.
            </p>
          </>
        ) : (
          <>
            <h2 className="font-display text-[34px] leading-tight">You&apos;ve used this week&apos;s free words.</h2>
            <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink-2">Free resets on Monday. Pro has no weekly limit.</p>
          </>
        )}
        <div className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-3 text-left">
          <div className="rounded-2xl bg-paper-2 p-4">
            <div className="font-display text-[28px] leading-none">{f.limit.toLocaleString()}</div>
            <div className="mt-1 text-[12px] text-ink-3">words you didn&apos;t type this week</div>
          </div>
          <div className="rounded-2xl bg-paper-2 p-4">
            <div className="font-display text-[28px] leading-none">~{minutes} min</div>
            <div className="mt-1 text-[12px] text-ink-3">saved against your {f.onboarding.typingWpm} wpm typing</div>
          </div>
        </div>
        <div className="mt-7 flex flex-col gap-2.5">
          {f.invoices.some((i) => i.status === "Trial") ? (
            <Button size="lg" onClick={() => f.startCheckout("pro")}>Buy Pro</Button>
          ) : (
            <Button size="lg" onClick={f.startTrial}>Start 14-day Pro trial, no card</Button>
          )}
          <Button
            variant="ghost"
            onClick={() => {
              f.closePaywall();
              f.setNav("plan");
            }}
          >
            See plans: Pro $15 a month, or $12 billed yearly
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function Toasts() {
  const f = useFlow();
  return (
    <div className="fixed bottom-6 right-6 z-[70] flex w-[360px] flex-col gap-2.5">
      {f.toasts.map((t) => (
        <div key={t.id} className="rise rounded-2xl bg-night p-4 text-paper shadow-2xl">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-medium">{t.title}</div>
              {t.detail && <div className="mt-0.5 text-[12.5px] leading-relaxed text-paper/65">{t.detail}</div>}
            </div>
            <button aria-label="Dismiss" onClick={() => f.dismissToast(t.id)} className="text-paper/40 hover:text-paper">
              <X className="h-4 w-4" />
            </button>
          </div>
          {t.action && (
            <button
              onClick={() => {
                t.action!.run();
                f.dismissToast(t.id);
              }}
              className="mt-3 rounded-full bg-paper px-3.5 py-1.5 text-[12.5px] font-medium text-ink hover:bg-white"
            >
              {t.action.label}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

/** Day 12 of 14: say plainly what happens next, with both choices. */
function TrialBanner() {
  const f = useFlow();
  const [hidden, setHidden] = React.useState(false);
  const d = f.trialDaysLeft;
  if (hidden || f.plan !== "pro" || d === null || d === 0 || d > 2) return null;
  return (
    <div className="mx-auto mb-6 flex max-w-[1180px] flex-wrap items-center gap-4 rounded-2xl border border-ochre/30 bg-ochre-soft px-5 py-3.5 rise">
      <div className="min-w-0 flex-1 text-[14px]">
        <span className="font-medium">Your Pro trial ends in {d === 1 ? "1 day" : `${d} days`}.</span>{" "}
        <span className="text-ink-2">Keep unlimited words for $15 a month, or $12 a month billed yearly. Do nothing and you drop to Free. Nothing you made is deleted either way.</span>
      </div>
      <Button size="sm" onClick={() => f.startCheckout("pro")}>Keep Pro</Button>
      <Button size="sm" variant="ghost" onClick={() => setHidden(true)}>Later</Button>
    </div>
  );
}

/** Day 14: the trial is over. Pay, or carry on with Free. Closing means Free. */
function TrialEnded() {
  const f = useFlow();
  const open = f.plan === "pro" && f.trialDaysLeft === 0 && !f.checkoutSession;
  const used = f.history.reduce((n, h) => n + h.words, 0);
  return (
    <Modal open={open} onClose={f.endTrialToFree} width={520}>
      <div className="text-center">
        <h2 className="font-display text-[34px] leading-tight">Your Pro trial has ended.</h2>
        <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink-2">
          Choose what happens next. Your dictionary, snippets, notes and history stay on either plan.
        </p>
        <div className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-3 text-left">
          <div className="rounded-2xl bg-paper-2 p-4">
            <div className="font-display text-[28px] leading-none">{used.toLocaleString()}</div>
            <div className="mt-1 text-[12px] text-ink-3">words dictated in your history</div>
          </div>
          <div className="rounded-2xl bg-paper-2 p-4">
            <div className="font-display text-[28px] leading-none">{f.dictionary.length}</div>
            <div className="mt-1 text-[12px] text-ink-3">words in your dictionary</div>
          </div>
        </div>
        <div className="mt-7 flex flex-col gap-2.5">
          <Button size="lg" onClick={() => f.startCheckout("pro")}>Keep Pro: $15 a month, or $12 billed yearly</Button>
          <Button variant="ghost" onClick={f.endTrialToFree}>Continue on Free (2,000 words a week)</Button>
        </div>
      </div>
    </Modal>
  );
}
