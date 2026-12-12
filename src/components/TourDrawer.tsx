"use client";

import React from "react";
import { ArrowUpRight, X } from "lucide-react";
import { useFlow } from "../context/WhisperFlowContext";
import type { Mode, NavSection } from "../lib/types";
import { Button, cx, Eyebrow } from "./ui";

const FLOWS: { n: number; title: string; how: string; nav?: NavSection; mode?: Mode; act?: "onboarding" | "trial" }[] = [
  { n: 1, title: "Sign in and set up", how: "Google and GitHub show a consent step. Setup is four steps: permissions, the Fn key, your role, a first dictation.", act: "onboarding" },
  { n: 2, title: "Dictate into any app", how: "Pick a task, play the sample, hold to talk, or type what you'd say. Watch the edits in the margin.", nav: "home", mode: "dictate" },
  { n: 3, title: "Flow learns from your edits", how: "After a dictation, change a name in the app text. Flow offers to learn it.", nav: "home", mode: "dictate" },
  { n: 4, title: "Edit by voice (Command)", how: "Opens Try it in Command. On Free it offers a trial first.", nav: "home", mode: "command" },
  { n: 5, title: "Capture, then send it on", how: "Capture a thought, then Send to Slack. The first send walks you through connecting: what it can see, the consent page, where notes go. Linear is already connected.", nav: "home", mode: "capture" },
  { n: 6, title: "Connections", how: "Apps that need no setup, a context switch per app, and the four tools notes can go to.", nav: "connections" },
  { n: 7, title: "Dictionary, snippets, style", how: "Add a word or a snippet, set how formal each kind of app is.", nav: "dictionary" },
  { n: 8, title: "History and your numbers", how: "Ready-to-send rate, time saved, replay a recording.", nav: "history" },
  { n: 9, title: "The weekly limit, then paying", how: "On Free at 1,955 words, one dictation crosses 2,000: it finishes, then asks. Buy Pro opens the hosted payment page in test mode: 4242 pays, 3155 asks your bank, 9995 is declined.", nav: "plan" },
  { n: 10, title: "Trial reminder and ending", how: "Jumps to day 12 of the Pro trial. Then pick Trial ended below: pay, or drop to Free and keep everything.", act: "trial" },
  { n: 11, title: "Billing after you pay", how: "Change the card, download a receipt, pause and resume, or try to cancel and see the offer that matches your reason.", nav: "plan" },
  { n: 12, title: "Languages and your data", how: "Pick up to three languages. Export downloads a real file. Delete asks you to type DELETE.", nav: "settings" },
  { n: 13, title: "Teams and privacy", how: "The 30-day pilot report, shared words, the team data lock, no-retention mode.", nav: "team" },
];

export function TourDrawer() {
  const f = useFlow();
  if (!f.showTour) return null;
  return (
    <div className="fixed inset-0 z-50">
      <button aria-label="Close guide" className="absolute inset-0 bg-ink/25" onClick={() => f.setShowTour(false)} />
      <div className="absolute right-0 top-0 flex h-full w-[420px] flex-col border-l border-line bg-card shadow-2xl rise">
        <div className="flex items-start justify-between p-7 pb-4">
          <div>
            <Eyebrow>Reviewer guide</Eyebrow>
            <h2 className="mt-1 font-display text-[34px] leading-tight">{FLOWS.length} flows to click</h2>
          </div>
          <button aria-label="Close" onClick={() => f.setShowTour(false)} className="rounded-lg p-1.5 text-ink-3 hover:bg-paper-2">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-7 scroll-thin">
          <ol className="space-y-1">
            {FLOWS.map((x) => (
              <li key={x.n}>
                <button
                  onClick={() => {
                    if (x.act === "onboarding") f.setShowOnboarding(true);
                    if (x.act === "trial") f.setPersona("trial_day12");
                    if (x.mode) f.setHomeMode(x.mode);
                    if (x.nav) f.setNav(x.nav);
                    f.setShowTour(false);
                  }}
                  className="group flex w-full gap-4 rounded-2xl p-3 text-left hover:bg-paper-2"
                >
                  <span className="font-display text-[26px] leading-none text-vermilion">{x.n}</span>
                  <span className="flex-1">
                    <span className="flex items-center gap-1 text-[14.5px] font-medium">
                      {x.title} <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-60" />
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-ink-3">{x.how}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-3 border-t border-line p-7">
          <Eyebrow>Switch account state</Eyebrow>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["free_near_cap", "Free, near limit"],
                ["trial_day12", "Trial, day 12"],
                ["trial_ended", "Trial ended"],
                ["pro", "Pro, paid"],
                ["team_admin", "Team admin"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => {
                  f.setPersona(id);
                  if (id === "trial_ended" || id === "trial_day12") f.setShowTour(false);
                }}
                className={cx(
                  "rounded-xl border px-2 py-2.5 text-[12.5px]",
                  (id === "free_near_cap" && f.plan === "free") ||
                    (id === "pro" && f.plan === "pro" && f.trialDaysLeft === null) ||
                    (id === "trial_day12" && f.plan === "pro" && !!f.trialDaysLeft) ||
                    (id === "trial_ended" && f.plan === "pro" && f.trialDaysLeft === 0) ||
                    (id === "team_admin" && f.plan === "team") ? "border-ink bg-paper-2 font-medium" : "border-line hover:border-ink-3"
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <Button variant="ghost" size="sm" className="-ml-3" onClick={f.resetDemo}>
            Reset all demo data
          </Button>
        </div>
      </div>
    </div>
  );
}
