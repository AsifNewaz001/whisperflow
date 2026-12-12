"use client";

import React, { useState } from "react";
import { ShieldCheck, UserPlus, X } from "lucide-react";
import { useFlow } from "../context/WhisperFlowContext";
import { PILOT, PRICES } from "../lib/data";
import type { Member } from "../lib/types";
import { Badge, Button, Card, cx, Eyebrow, Field, Meter, PageHeader, Toggle } from "./ui";

export function TeamView() {
  const f = useFlow();
  const [name, setName] = useState("");
  const [mail, setMail] = useState("");
  const [team, setTeam] = useState<Member["team"]>("Sales");
  const onTeam = f.plan === "team";
  const pct = Math.round((PILOT.seatsActive / PILOT.seatsInvited) * 100);
  const teamWords = f.dictionary.filter((d) => d.scope === "team").length;
  const teamSnips = f.snippets.filter((s) => s.scope === "team").length;

  return (
    <div>
      <PageHeader
        title={<>Northwind <span className="text-ink-3">team</span></>}
        lede={onTeam ? "You're on the Team plan. Shared words, snippets and one data policy for everyone." : "A 30-day pilot for the sales, support and success teams, started by three engineers who already use Pro."}
        right={
          !onTeam && (
            <Button onClick={() => f.setNav("plan")}>
              Convert to Team, ${PRICES.team.annual} a seat
            </Button>
          )
        }
      />

      <Card className="mb-6 overflow-hidden rise rise-1">
        <div className="flex items-center justify-between border-b border-line-2 px-7 py-4">
          <div className="flex items-center gap-3">
            <Eyebrow>Pilot report</Eyebrow>
            <Badge tone={onTeam ? "moss" : "ochre"}>{onTeam ? "Converted" : `Day ${PILOT.day} of 30`}</Badge>
          </div>
          <span className="text-[12px] text-ink-3">Counts only. Admins never see what anyone said.</span>
        </div>
        <div className="grid gap-8 p-7 lg:grid-cols-[1.1fr_1fr_1fr]">
          <div>
            <div className="font-display text-[72px] leading-none">
              {pct}
              <span className="text-[40px] text-ink-3">%</span>
            </div>
            <div className="mt-2 text-[14px] text-ink-2">
              of invited seats dictate every week: <b>{PILOT.seatsActive}</b> of {PILOT.seatsInvited}.
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4 text-[13px]">
              <div>
                <div className="font-display text-[28px] leading-none">{PILOT.dictationsPerActiveSeat}</div>
                <div className="mt-1 text-ink-3">dictations a day per active seat</div>
              </div>
              <div>
                <div className="font-display text-[28px] leading-none">{PILOT.hoursSavedPerSeatWeek}h</div>
                <div className="mt-1 text-ink-3">saved per seat each week</div>
              </div>
            </div>
            <p className="mt-5 text-[12px] leading-relaxed text-ink-3">Pilot target is 40% active at day 30. Simulated numbers for the demo.</p>
          </div>
          <div>
            <div className="mb-3 text-[13px] font-medium">Active seats by team</div>
            <div className="space-y-3.5">
              {PILOT.byTeam.map((t) => (
                <div key={t.team}>
                  <div className="mb-1 flex justify-between text-[12.5px]">
                    <span>{t.team}</span>
                    <span className="font-mono text-ink-3">
                      {t.active}/{t.invited}
                    </span>
                  </div>
                  <Meter value={t.active} max={t.invited} tone={t.active / t.invited >= 0.6 ? "ink" : "ochre"} />
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-3 text-[13px] font-medium">Where they dictate</div>
            <div className="space-y-2.5">
              {PILOT.topApps.map((a) => (
                <div key={a.app} className="flex items-center gap-3 text-[12.5px]">
                  <span className="w-20 shrink-0">{a.app}</span>
                  <div className="h-5 flex-1 overflow-hidden rounded-md bg-paper-2">
                    <div className="h-full rounded-md bg-vermilion/80" style={{ width: `${a.share * 2.4}%` }} />
                  </div>
                  <span className="w-9 text-right font-mono text-ink-3">{a.share}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="overflow-hidden rise rise-2">
          <div className="flex items-center justify-between border-b border-line-2 px-6 py-4">
            <Eyebrow>People</Eyebrow>
            <span className="text-[12.5px] text-ink-3">{f.members.length} seats</span>
          </div>
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="text-left text-[11.5px] text-ink-3">
                <th className="px-6 py-2.5 font-medium">Name</th>
                <th className="py-2.5 font-medium">Team</th>
                <th className="py-2.5 font-medium">Role</th>
                <th className="py-2.5 text-right font-medium">Dictations a day</th>
                <th className="py-2.5 pr-6 text-right font-medium">Hours saved</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-line-2">
              {f.members.map((m) => (
                <tr key={m.id} className="group">
                  <td className="px-6 py-3">
                    <div className="font-medium">{m.name}</div>
                    <div className="text-[12px] text-ink-3">{m.email}</div>
                  </td>
                  <td>{m.team}</td>
                  <td>{m.status === "Invited" ? <Badge tone="ochre">Invited</Badge> : m.role}</td>
                  <td className="text-right font-mono">{m.dictationsPerDay || "-"}</td>
                  <td className="pr-6 text-right font-mono">{m.hoursSaved ? `${m.hoursSaved}h` : "-"}</td>
                  <td className="pr-4">
                    {m.role !== "Owner" && (
                      <button aria-label={`Remove ${m.name}`} onClick={() => f.removeMember(m.id)} className="rounded p-1 text-ink-3 opacity-0 group-hover:opacity-100 hover:text-vermilion">
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <form
            className="flex flex-wrap items-end gap-3 border-t border-line-2 bg-paper/50 px-6 py-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim() || !mail.includes("@")) return;
              f.invite(name.trim(), mail.trim(), team);
              setName("");
              setMail("");
            }}
          >
            <div className="w-40">
              <Field label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jo Park" />
            </div>
            <div className="min-w-48 flex-1">
              <Field label="Work email" value={mail} onChange={(e) => setMail(e.target.value)} placeholder="jo@northwind.dev" />
            </div>
            <select value={team} onChange={(e) => setTeam(e.target.value as Member["team"])} className="h-10 rounded-xl border border-line bg-card px-3 text-sm">
              {["Sales", "Support", "Success", "Engineering"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <Button type="submit" disabled={!name.trim() || !mail.includes("@")}>
              <UserPlus className="h-4 w-4" /> Invite
            </Button>
          </form>
        </Card>

        <div className="space-y-6 rise rise-3">
          <Card className="p-6">
            <Eyebrow>Shared with everyone</Eyebrow>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <button onClick={() => f.setNav("dictionary")} className="rounded-2xl bg-paper-2 p-4 text-left hover:bg-paper-3">
                <div className="font-display text-[30px] leading-none">{teamWords}</div>
                <div className="mt-1 text-[12.5px] text-ink-3">team words</div>
              </button>
              <button onClick={() => f.setNav("snippets")} className="rounded-2xl bg-paper-2 p-4 text-left hover:bg-paper-3">
                <div className="font-display text-[30px] leading-none">{teamSnips}</div>
                <div className="mt-1 text-[12.5px] text-ink-3">team snippets</div>
              </button>
            </div>
            <p className="mt-4 text-[12.5px] leading-relaxed text-ink-3">The support pack (refund timing, password reset, bug acknowledgement) was loaded on day 1 of the pilot.</p>
          </Card>
          <Card className="p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className={cx("mt-0.5 h-5 w-5", f.settings.teamPolicyLocked ? "text-moss" : "text-ink-3")} />
              <div className="flex-1">
                <div className="text-[14px] font-medium">Lock the data policy for everyone</div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-3">Training stays off and nothing is kept on our servers, for every seat. People can&apos;t change it themselves.</p>
              </div>
              <Toggle
                label="Lock team data policy"
                on={f.settings.teamPolicyLocked}
                onChange={(v) => {
                  f.updateSettings({ teamPolicyLocked: v, ...(v ? { improveModel: false, noRetention: true } : {}) });
                  f.toast({ title: v ? "Team data policy locked" : "Team data policy unlocked", detail: v ? "Training off and no retention for all seats." : "Each person chooses again." });
                }}
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
