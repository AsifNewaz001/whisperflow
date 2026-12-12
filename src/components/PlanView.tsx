"use client";

import React, { useState } from "react";
import { Check, CreditCard, Download } from "lucide-react";
import { useFlow } from "../context/WhisperFlowContext";
import { PRICES, TEST_CARDS } from "../lib/data";
import { downloadReceipt } from "../lib/download";
import type { BillingCycle } from "../lib/types";
import { Badge, Button, Card, cx, Eyebrow, Field, Modal, PageHeader, Segmented } from "./ui";

const FEATURES = {
  free: ["2,000 words a week on desktop", "Dictation in every app", "Dictionary and snippets", "History on this Mac", "Quick Capture and Notes"],
  pro: ["Unlimited words", "Command Mode (beta)", "History and audio across devices", "Priority support", "14-day trial, no card"],
  team: ["Everything in Pro", "Shared dictionary and snippets", "Team data policy lock", "Adoption and time-saved report", "One invoice, seats prorated", "30-day pilot for up to 25 seats"],
};

export function PlanView() {
  const f = useFlow();
  const [cancel, setCancel] = useState(false);
  const [changeCard, setChangeCard] = useState(false);
  const yearly = f.cycle === "annual";
  const trialUsed = f.invoices.some((i) => i.status === "Trial");

  return (
    <div>
      <PageHeader
        title="Plan"
        lede="Free is enough to build the habit. Pro takes the weekly limit away. Team keeps everyone's words and policy in one place."
        right={
          <Segmented<BillingCycle>
            value={f.cycle}
            onChange={f.setCycle}
            options={[
              { value: "monthly", label: "Monthly" },
              { value: "annual", label: <span>Yearly <span className="text-moss">save 20%</span></span> },
            ]}
          />
        }
      />

      <div className="grid gap-5 md:grid-cols-3">
        <PlanCard name="Free" price="$0" sub="forever" items={FEATURES.free} current={f.plan === "free"} className="rise-1">
          {f.plan === "free" ? <Button variant="soft" disabled className="w-full">Your plan</Button> : <Button variant="ghost" className="w-full" onClick={() => setCancel(true)}>Switch to Free</Button>}
        </PlanCard>
        <PlanCard
          name="Pro"
          price={`$${yearly ? PRICES.pro.annual : PRICES.pro.monthly}`}
          sub={yearly ? "a month, billed yearly ($144)" : "a month"}
          items={FEATURES.pro}
          current={f.plan === "pro"}
          featured
          className="rise-2"
        >
          {f.plan === "pro" && f.trialDaysLeft === null ? (
            <Button variant="soft" disabled className="w-full">Your plan</Button>
          ) : (
            <div className="space-y-2">
              {f.plan === "free" && f.trialDaysLeft === null && !trialUsed && (
                <Button className="w-full" variant="accent" onClick={f.startTrial}>Start 14-day trial</Button>
              )}
              <Button className="w-full" variant={f.plan === "free" ? "outline" : "ink"} onClick={() => f.startCheckout("pro")}>
                {f.trialDaysLeft !== null ? "Keep Pro after the trial" : "Buy Pro"}
              </Button>
            </div>
          )}
        </PlanCard>
        <PlanCard
          name="Team"
          price={`$${yearly ? PRICES.team.annual : PRICES.team.monthly}`}
          sub={yearly ? "a seat a month, billed yearly" : "a seat a month"}
          items={FEATURES.team}
          current={f.plan === "team"}
          className="rise-3"
        >
          {f.plan === "team" ? <Button variant="soft" disabled className="w-full">Your plan</Button> : <Button className="w-full" variant="outline" onClick={() => f.startCheckout("team")}>Buy Team</Button>}
        </PlanCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden rise rise-3">
          <div className="border-b border-line-2 px-6 py-4">
            <Eyebrow>Receipts</Eyebrow>
          </div>
          {f.invoices.length === 0 ? (
            <div className="px-6 py-10 text-center text-[13.5px] text-ink-3">No charges yet. Start a trial or buy a plan to see a receipt here.</div>
          ) : (
            <table className="w-full text-[13.5px]">
              <tbody className="divide-y divide-line-2">
                {f.invoices.map((i) => (
                  <tr key={i.id}>
                    <td className="px-6 py-3 text-ink-3">{i.date}</td>
                    <td>{i.description}</td>
                    <td className="text-ink-3">{i.card ? `•••• ${i.card}` : ""}</td>
                    <td>
                      <Badge tone={i.status === "Paid" ? "moss" : i.status === "Credit" ? "accent" : "ochre"}>{i.status}</Badge>
                    </td>
                    <td className="text-right font-mono">{i.amount < 0 ? `-$${Math.abs(i.amount).toFixed(2)}` : `$${i.amount.toFixed(2)}`}</td>
                    <td className="w-12 pr-4 text-right">
                      <button aria-label={`Download receipt for ${i.description}`} title="Download receipt" onClick={() => downloadReceipt(i, f.email)} className="rounded-lg p-1.5 text-ink-3 hover:bg-paper-2 hover:text-ink">
                        <Download className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <Card className="h-fit p-6 rise rise-4">
          <Eyebrow>Billing</Eyebrow>
          {f.paused && (
            <div className="mt-3 rounded-xl bg-ochre-soft p-3.5 text-[13px] leading-relaxed text-ochre">
              Paused for 30 days. Nothing is charged, and your words, dictionary and history stay. It resumes by itself after 30 days.
              <Button size="sm" className="mt-2.5" onClick={f.resumePlan}>Resume now</Button>
            </div>
          )}
          <div className="mt-3 flex items-center gap-3">
            <div className="flex h-9 w-12 items-center justify-center rounded-lg bg-paper-2 text-ink-3">
              <CreditCard className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1 text-[13.5px]">
              {f.card ? (
                <>
                  <div className="font-medium">{f.card.brand} •••• {f.card.last4}</div>
                  <div className="text-[12px] text-ink-3">Expires {f.card.exp.replace(/\s/g, "")}</div>
                </>
              ) : (
                <div className="text-ink-3">No card on file. You add one at checkout.</div>
              )}
            </div>
            {f.card && (
              <Button size="sm" variant="outline" onClick={() => setChangeCard(true)}>Change</Button>
            )}
          </div>
          <p className="mt-5 border-t border-line-2 pt-4 text-[13px] text-ink-2">
            Demo promo code: <span className="font-mono font-medium text-ink">FOUNDER20</span> for 20% off. Checkout runs in test mode; nothing is charged.
          </p>
          {f.plan !== "free" && !f.paused && (
            <Button variant="ghost" size="sm" className="mt-3 -ml-3 text-vermilion" onClick={() => setCancel(true)}>
              Cancel or pause plan
            </Button>
          )}
        </Card>
      </div>

      <ChangeCard open={changeCard} onClose={() => setChangeCard(false)} />
      <CancelFlow open={cancel} onClose={() => setCancel(false)} />
    </div>
  );
}

function PlanCard({ name, price, sub, items, current, featured, children, className }: { name: string; price: string; sub: string; items: string[]; current: boolean; featured?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <Card className={cx("relative flex flex-col p-7 rise", featured && "border-ink shadow-[0_20px_40px_-24px_rgba(28,26,23,.4)]", className)}>
      <div className="flex items-center justify-between">
        <span className="font-display text-[30px] leading-none">{name}</span>
        {current && <Badge tone="ink">Current</Badge>}
        {!current && featured && <Badge tone="accent">Most people</Badge>}
      </div>
      <div className="mt-5 flex items-baseline gap-2">
        <span className="font-display text-[54px] leading-none">{price}</span>
        <span className="text-[13px] text-ink-3">{sub}</span>
      </div>
      <ul className="mt-6 flex-1 space-y-2.5 text-[14px]">
        {items.map((i) => (
          <li key={i} className="flex gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-moss" /> {i}
          </li>
        ))}
      </ul>
      <div className="mt-7">{children}</div>
    </Card>
  );
}

const REASONS = [
  { id: "price", label: "It costs too much", offer: "discount" as const, pitch: "Stay for 50% off the next three months." },
  { id: "usage", label: "I'm not using it enough", offer: "pause" as const, pitch: "Pause for 30 days instead. Nothing is charged and nothing is lost." },
  { id: "privacy", label: "I'm worried about privacy", offer: "privacy" as const, pitch: "Turn on no-retention mode: nothing you say is kept on our servers." },
  { id: "accuracy", label: "It gets my words wrong", offer: "pause" as const, pitch: "Most fixes are one dictionary word away. Pause for 30 days and we'll email three tips." },
  { id: "other", label: "Something else", offer: null, pitch: "" },
];

function CancelFlow({ open, onClose }: { open: boolean; onClose: () => void }) {
  const f = useFlow();
  const [reason, setReason] = useState<string | null>(null);
  const r = REASONS.find((x) => x.id === reason);
  const close = () => {
    setReason(null);
    onClose();
  };
  return (
    <Modal open={open} onClose={close} width={500}>
      <Eyebrow>Before you go</Eyebrow>
      <h2 className="mt-2 font-display text-[32px] leading-tight">What&apos;s the main reason?</h2>
      <div className="mt-5 space-y-2">
        {REASONS.map((x) => (
          <button key={x.id} onClick={() => setReason(x.id)} className={cx("w-full rounded-xl border px-4 py-3 text-left text-[14px] transition", reason === x.id ? "border-ink bg-paper-2" : "border-line hover:border-ink-3")}>
            {x.label}
          </button>
        ))}
      </div>
      {r && r.offer && (
        <div className="rise mt-5 rounded-2xl bg-vermilion-soft/60 p-4 text-[14px]">
          {r.pitch}
          <div className="mt-3">
            <Button
              size="sm"
              onClick={() => {
                if (r.offer === "privacy") {
                  f.updateSettings({ noRetention: true, cloudHistory: false });
                  f.toast({ title: "No-retention mode on", detail: "Your plan stays as it is." });
                } else f.applyOffer(r.offer!);
                close();
              }}
            >
              {r.offer === "discount" ? "Take 50% off" : r.offer === "pause" ? "Pause for 30 days" : "Turn it on and stay"}
            </Button>
          </div>
        </div>
      )}
      <div className="mt-6 flex justify-between">
        <Button variant="ghost" onClick={close}>Keep my plan</Button>
        <Button
          variant="outline"
          disabled={!reason}
          onClick={() => {
            f.applyOffer("cancel");
            close();
          }}
        >
          Cancel anyway
        </Button>
      </div>
    </Modal>
  );
}

function ChangeCard({ open, onClose }: { open: boolean; onClose: () => void }) {
  const f = useFlow();
  const [number, setNumber] = useState("");
  const [exp, setExp] = useState("12 / 29");
  const [error, setError] = useState("");
  const close = () => {
    setNumber("");
    setError("");
    onClose();
  };
  return (
    <Modal open={open} onClose={close} width={460}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const n = number.replace(/\D/g, "");
          const known = TEST_CARDS.find((c) => c.number.replace(/\D/g, "") === n);
          if (!known) return setError("Use one of the test cards below. Billing runs in test mode.");
          if (n.endsWith("9995")) return setError("That card was declined: insufficient funds. Your current card stays on file.");
          f.setCard({ brand: known.brand, last4: n.slice(-4), exp });
          close();
        }}
      >
        <Eyebrow>Billing</Eyebrow>
        <h2 className="mt-2 font-display text-[30px] leading-tight">Change card</h2>
        <p className="mt-1.5 text-[13.5px] text-ink-2">The new card is used from your next invoice. Nothing is charged now.</p>
        <div className="mt-5 space-y-3">
          <Field label="Card number" inputMode="numeric" placeholder="1234 1234 1234 1234" value={number} onChange={(e) => setNumber(e.target.value)} className="font-mono" />
          <Field label="Expiry" value={exp} onChange={(e) => setExp(e.target.value)} className="font-mono" />
        </div>
        {error && <p className="mt-3 text-[13px] text-vermilion">{error}</p>}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {TEST_CARDS.map((c) => (
            <button key={c.number} type="button" onClick={() => setNumber(c.number)} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11.5px] text-ink-2 hover:border-ink-3" title={c.result}>
              {c.brand} {c.number.slice(-4)}
            </button>
          ))}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={close}>Cancel</Button>
          <Button type="submit">Save card</Button>
        </div>
      </form>
    </Modal>
  );
}
