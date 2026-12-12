"use client";

import React from "react";
import { Check, ChevronRight, FileCode2, Hash, Inbox, Paperclip, Search, Send, Sparkles } from "lucide-react";
import type { AppKind } from "../../lib/types";
import { Bars, cx } from "../ui";

export type FlowState = "idle" | "listening" | "working" | "done" | "blocked";

interface StageProps {
  app: AppKind | "browser";
  appName: string;
  flow: FlowState;
  levels: number[];
  ghost: string;
  composer: React.ReactNode;
  overlay?: React.ReactNode;
  seconds: number;
}

/** A desktop screen with one app open and the Flow bar floating at the bottom. */
export function Stage({ app, appName, flow, levels, ghost, composer, overlay, seconds }: StageProps) {
  const dark = app === "agent";
  return (
    <div className="relative overflow-hidden rounded-[22px] border border-line bg-[#d8cfbf] p-3 shadow-[0_30px_60px_-30px_rgba(28,26,23,.45)]">
      {/* desktop wallpaper */}
      <div className="pointer-events-none absolute inset-0 opacity-70" style={{ background: "radial-gradient(120% 80% at 10% 0%, #efe6d6 0%, transparent 60%), radial-gradient(80% 70% at 100% 100%, #c9b99f 0%, transparent 60%)" }} />
      <div className={cx("relative flex h-[468px] flex-col overflow-hidden rounded-[14px] border shadow-xl", dark ? "border-black/40 bg-[#1b1a1e] text-[#e7e3dc]" : "border-black/10 bg-white text-[#1f1f1f]")}>
        <TitleBar dark={dark} title={appName} />
        <div className="relative min-h-0 flex-1">
          {app === "agent" && <AgentApp composer={composer} />}
          {app === "chat" && <ChatApp composer={composer} />}
          {app === "helpdesk" && <HelpdeskApp composer={composer} />}
          {app === "mail" && <MailApp composer={composer} />}
          {app === "crm" && <CrmApp composer={composer} />}
          {app === "browser" && <BrowserApp />}
          {overlay}
        </div>
      </div>
      <FlowBar flow={flow} levels={levels} ghost={ghost} seconds={seconds} />
    </div>
  );
}

function TitleBar({ dark, title }: { dark: boolean; title: string }) {
  return (
    <div className={cx("flex h-9 shrink-0 items-center gap-2 border-b px-3.5", dark ? "border-white/5 bg-[#151417]" : "border-black/5 bg-[#f6f5f3]")}>
      <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
      <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
      <span className="h-3 w-3 rounded-full bg-[#28c840]" />
      <span className={cx("ml-3 text-[12px] font-medium", dark ? "text-white/45" : "text-black/45")}>{title}</span>
    </div>
  );
}

export function FlowBar({ flow, levels, ghost, seconds }: { flow: FlowState; levels: number[]; ghost: string; seconds: number }) {
  const open = flow === "listening" || flow === "working";
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-6 flex flex-col items-center gap-2">
      {flow === "listening" && ghost && (
        <div className="max-w-[70%] truncate rounded-full bg-black/55 px-3.5 py-1 text-[12px] text-white/85 backdrop-blur">
          {ghost}
        </div>
      )}
      <div
        className={cx(
          "flex items-center justify-center overflow-hidden rounded-full bg-night text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,.55)] ring-1 ring-white/10 transition-all duration-300 ease-out",
          open ? "h-10 w-[200px] px-4" : flow === "done" || flow === "blocked" ? "h-9 w-[150px] px-3" : "h-[14px] w-[58px]"
        )}
      >
        {flow === "idle" && (
          <span className="flex gap-[5px]">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="h-[3px] w-[3px] rounded-full bg-white/50" />
            ))}
          </span>
        )}
        {flow === "listening" && (
          <span className="flex w-full items-center gap-3">
            <span className="pulse-ring h-2.5 w-2.5 rounded-full bg-vermilion" />
            <Bars levels={levels} className="h-5 flex-1 justify-center" color="#f5f1ea" />
            <span className="font-mono text-[11px] text-white/55">{seconds.toFixed(1)}s</span>
          </span>
        )}
        {flow === "working" && (
          <span className="relative flex w-full items-center justify-center gap-2 text-[12.5px] text-white/85">
            <span className="shimmer absolute inset-0 rounded-full" />
            <Sparkles className="h-3.5 w-3.5" /> Cleaning up
          </span>
        )}
        {flow === "done" && (
          <span className="flex items-center gap-1.5 text-[12.5px] text-white/90">
            <Check className="h-3.5 w-3.5 text-[#8fd19e]" /> Inserted
          </span>
        )}
        {flow === "blocked" && <span className="text-[12px] text-white/80">Weekly limit reached</span>}
      </div>
    </div>
  );
}

/* ---------- Mock apps. Generic stand-ins, labelled with the app name only. ---------- */

function AgentApp({ composer }: { composer: React.ReactNode }) {
  const code = [
    ["export function", "PromoCodeField", "() {"],
    ["  const [code, setCode] =", "useState", '("");'],
    ["  // cleared when the user navigates back", "", ""],
    ["  return", "<Input", "value={code} />;"],
    ["}", "", ""],
  ];
  return (
    <div className="flex h-full">
      <div className="w-44 shrink-0 border-r border-white/5 bg-[#18171a] p-3 text-[12px] text-white/50">
        <div className="mb-2 text-[10.5px] uppercase tracking-wider text-white/30">Explorer</div>
        {["src", "  checkout", "    CheckoutPage.tsx", "    PromoCodeField.tsx", "    checkout.spec.ts", "  cart", "    store.ts"].map((f) => (
          <div key={f} className={cx("flex items-center gap-1.5 py-[3px] whitespace-pre", f.includes("PromoCode") && "text-white/85")}>
            {f.includes(".") ? <FileCode2 className="h-3 w-3 opacity-60" /> : <ChevronRight className="h-3 w-3 opacity-40" />}
            {f.trim()}
          </div>
        ))}
      </div>
      <div className="min-w-0 flex-1 overflow-hidden whitespace-pre p-5 font-mono text-[11.5px] leading-6 text-white/55">
        {code.map((l, i) => (
          <div key={i} className="flex gap-4">
            <span className="w-4 text-right text-white/20">{i + 12}</span>
            <span>
              <span className="text-[#c792ea]">{l[0]}</span> <span className="text-[#82aaff]">{l[1]}</span> {l[2]}
            </span>
          </div>
        ))}
      </div>
      <div className="flex w-[290px] shrink-0 flex-col border-l border-white/5 bg-[#18171a]">
        <div className="flex items-center gap-2 border-b border-white/5 px-4 py-2.5 text-[12px] text-white/60">
          <Sparkles className="h-3.5 w-3.5" /> Agent
        </div>
        <div className="flex-1 space-y-3 p-4 text-[12px] leading-relaxed text-white/55">
          <div className="rounded-lg bg-white/5 p-3">I looked at PromoCodeField.tsx. What should happen to the code when the user leaves the page?</div>
        </div>
        <div className="m-3 rounded-xl border border-white/10 bg-[#222126] p-3">
          <div className="max-h-[190px] min-h-[88px] overflow-y-auto text-[12.5px] leading-relaxed text-white/90 scroll-thin">{composer}</div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-white/35">
            <span>@ Add context</span>
            <Send className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ChatApp({ composer }: { composer: React.ReactNode }) {
  return (
    <div className="flex h-full">
      <div className="w-44 shrink-0 bg-[#3f0e40] p-3 text-[12.5px] text-white/70">
        <div className="mb-3 font-semibold text-white">Northwind</div>
        {["general", "release", "design", "support-escalations"].map((c) => (
          <div key={c} className={cx("flex items-center gap-1.5 rounded px-2 py-1", c === "release" && "bg-[#1164a3] text-white")}>
            <Hash className="h-3 w-3 opacity-70" /> {c}
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-black/5 px-5 py-2.5 text-[13px] font-semibold"># release</div>
        <div className="flex-1 space-y-4 p-5 text-[13px]">
          <Msg name="Priya Raman" time="10:02" text="Is the deploy done? I want to tell Northwind before their call." />
          <Msg name="Sam Okafor" time="10:04" text="Support queue is quiet so far 👍" />
        </div>
        <div className="m-4 rounded-lg border border-black/15 p-3">
          <div className="max-h-[130px] min-h-[64px] overflow-y-auto text-[13px] leading-relaxed scroll-thin">{composer}</div>
          <div className="mt-1 flex justify-end text-black/30">
            <Send className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Msg({ name, time, text }: { name: string; time: string; text: string }) {
  return (
    <div className="flex gap-2.5">
      <div className="h-8 w-8 shrink-0 rounded-md bg-gradient-to-br from-[#e8c9a5] to-[#b98a5e]" />
      <div>
        <div className="text-[13px]">
          <span className="font-semibold">{name}</span> <span className="text-[11px] text-black/40">{time}</span>
        </div>
        <div className="text-black/80">{text}</div>
      </div>
    </div>
  );
}

function HelpdeskApp({ composer }: { composer: React.ReactNode }) {
  return (
    <div className="flex h-full">
      <div className="w-48 shrink-0 border-r border-black/5 bg-[#f3f4f2] p-3 text-[12px]">
        <div className="mb-2 flex items-center gap-1.5 font-semibold text-black/70">
          <Inbox className="h-3.5 w-3.5" /> Your open tickets
        </div>
        {[
          ["#4821", "Refund not showing", true],
          ["#4817", "Can't reset password", false],
          ["#4810", "Invoice address", false],
        ].map(([id, t, on]) => (
          <div key={id as string} className={cx("mb-1 rounded-md px-2.5 py-2", on ? "bg-white shadow-sm" : "text-black/55")}>
            <div className="text-[10.5px] text-black/40">{id}</div>
            {t}
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-black/5 px-5 py-3">
          <div className="text-[14px] font-semibold">Refund not showing</div>
          <div className="text-[11.5px] text-black/45">#4821 · Maria Lopez · Priority: normal</div>
        </div>
        <div className="flex-1 p-5 text-[13px]">
          <div className="rounded-lg bg-[#f3f4f2] p-3.5 text-black/75">
            Hi, I cancelled my plan last week and was told I&apos;d get a refund, but I don&apos;t see it yet. Can you check? Thanks, Maria
          </div>
        </div>
        <div className="m-4 rounded-lg border border-black/15">
          <div className="flex gap-4 border-b border-black/5 px-3 py-1.5 text-[11.5px]">
            <span className="font-semibold text-[#03363d]">Public reply</span>
            <span className="text-black/40">Internal note</span>
          </div>
          <div className="max-h-[170px] min-h-[92px] overflow-y-auto whitespace-pre-wrap p-3 text-[13px] leading-relaxed scroll-thin">{composer}</div>
        </div>
      </div>
    </div>
  );
}

function MailApp({ composer }: { composer: React.ReactNode }) {
  return (
    <div className="flex h-full bg-[#f6f8fc]">
      <div className="w-40 shrink-0 p-3 text-[12.5px] text-black/60">
        <div className="mb-3 inline-flex rounded-2xl bg-[#c2e7ff] px-4 py-2.5 text-[13px] font-medium text-black/80">Compose</div>
        {["Inbox", "Starred", "Sent", "Drafts"].map((x, i) => (
          <div key={x} className={cx("rounded-full px-3 py-1", i === 0 && "bg-[#d3e3fd] font-semibold text-black/80")}>
            {x}
          </div>
        ))}
      </div>
      <div className="m-3 ml-0 flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="bg-[#f2f6fc] px-4 py-2 text-[12.5px] font-medium">New message</div>
        <div className="border-b border-black/5 px-4 py-2 text-[12.5px] text-black/60">To: David Chen &lt;david.chen@northwind.dev&gt;</div>
        <div className="border-b border-black/5 px-4 py-2 text-[12.5px]">Following up on today&apos;s demo</div>
        <div className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap p-4 text-[13px] leading-relaxed scroll-thin">{composer}</div>
        <div className="flex items-center gap-3 px-4 py-2.5">
          <span className="rounded-full bg-[#0b57d0] px-4 py-1.5 text-[12.5px] font-medium text-white">Send</span>
          <Paperclip className="h-4 w-4 text-black/40" />
        </div>
      </div>
    </div>
  );
}

function CrmApp({ composer }: { composer: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col bg-[#f3f2f2]">
      <div className="flex items-center gap-3 bg-white px-5 py-3 shadow-sm">
        <div className="h-8 w-8 rounded bg-[#ff5d2d]" />
        <div>
          <div className="text-[11px] text-black/45">Opportunity</div>
          <div className="text-[14px] font-semibold">Northwind, 15 seats</div>
        </div>
        <div className="ml-auto flex gap-1.5 text-[11px]">
          {["Discovery", "Demo", "Pilot", "Closed"].map((s, i) => (
            <span key={s} className={cx("rounded-full px-3 py-1", i <= 1 ? "bg-[#0176d3] text-white" : "bg-black/5 text-black/50")}>
              {s}
            </span>
          ))}
        </div>
      </div>
      <div className="flex min-h-0 flex-1 gap-3 p-3">
        <div className="w-52 shrink-0 rounded-lg bg-white p-3.5 text-[12px] shadow-sm">
          {[
            ["Account", "Northwind"],
            ["Amount", "$4,320 / yr"],
            ["Close date", "Mar 31"],
            ["Owner", "Asif Newaz"],
          ].map(([k, v]) => (
            <div key={k} className="mb-2.5">
              <div className="text-[10.5px] text-black/45">{k}</div>
              <div>{v}</div>
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col rounded-lg bg-white shadow-sm">
          <div className="border-b border-black/5 px-4 py-2.5 text-[12.5px] font-semibold">Log a call</div>
          <div className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap p-4 text-[13px] leading-relaxed scroll-thin">{composer}</div>
        </div>
      </div>
    </div>
  );
}

function BrowserApp() {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center gap-2 border-b border-black/5 bg-[#f6f5f3] px-4 py-2">
        <Search className="h-3.5 w-3.5 text-black/35" />
        <div className="flex-1 rounded-md bg-white px-3 py-1 text-[12px] text-black/45">docs.northwind.dev/pricing-call-notes</div>
      </div>
      <div className="mx-auto w-full max-w-xl flex-1 p-8 text-[13px] leading-7 text-black/70">
        <div className="mb-2 text-[20px] font-semibold text-black/85">Pricing call: notes</div>
        <p>Attendees: Priya Raman, David Chen. Agenda: seat count, pilot length, single sign-on.</p>
        <p className="mt-3">David wants the pricing deck before the internal review on Friday. Priya raised whether single sign-on is needed for the pilot or only for rollout.</p>
        <p className="mt-3 text-black/40">No text field is focused. Quick Capture works anyway.</p>
      </div>
    </div>
  );
}
