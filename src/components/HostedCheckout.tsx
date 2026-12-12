"use client";

import React, { useState } from "react";
import { ArrowLeft, Check, Download, Loader2, Lock, ShieldCheck } from "lucide-react";
import { useFlow } from "../context/WhisperFlowContext";
import { DEMO, PRICES, TEST_CARDS } from "../lib/data";
import { downloadReceipt } from "../lib/download";
import type { CardOnFile } from "../lib/types";
import { Badge, Button, cx, Logo } from "./ui";

type Phase = "form" | "processing" | "bank" | "wallet" | "done";
type Wallet = "Apple Pay" | "Google Pay";

const digits = (s: string) => s.replace(/\D/g, "");
const groupCard = (s: string) => digits(s).slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
const brandOf = (n: string) => (n.startsWith("5") ? "Mastercard" : "Visa");

/** A hosted payment page in test mode, opened from Plan, the paywall or the trial reminder. */
export function HostedCheckout() {
  const f = useFlow();
  const s = f.checkoutSession;
  if (!s) return null;
  return <CheckoutPage key={`${s.plan}-${s.seats}`} plan={s.plan} initialSeats={s.seats} />;
}

function CheckoutPage({ plan, initialSeats }: { plan: "pro" | "team"; initialSeats: number }) {
  const f = useFlow();
  const [phase, setPhase] = useState<Phase>("form");
  const [seats, setSeats] = useState(initialSeats);
  const [number, setNumber] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [name, setName] = useState(DEMO.name);
  const [country, setCountry] = useState("Bangladesh");
  const [promo, setPromo] = useState("");
  const [error, setError] = useState("");
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [paid, setPaid] = useState<number | null>(null);
  const [session] = useState(() => `cs_test_${Math.random().toString(36).slice(2, 12)}`);

  const yearly = f.cycle === "annual";
  const unit = PRICES[plan][f.cycle];
  const qty = plan === "team" ? seats : 1;
  const base = unit * (yearly ? 12 : 1) * qty;
  const promoOk = promo.trim().toUpperCase() === "FOUNDER20";
  const total = promoOk ? Math.round(base * 0.8 * 100) / 100 : base;
  const planName = plan === "pro" ? "WhisperFlow Pro" : "WhisperFlow Team";

  const finish = (card: CardOnFile) => {
    const amt = f.checkout({ plan, cycle: f.cycle, seats, card, promo: promoOk ? promo : undefined });
    setPaid(amt);
    setPhase("done");
  };

  const cancel = () => {
    f.closeCheckout();
    f.toast({ title: "Checkout cancelled", detail: "Nothing was charged." });
  };

  const pay = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const n = digits(number);
    const [mm, yy] = exp.split("/").map((x) => Number(x.trim()));
    if (n.length !== 16) return setError("Your card number is incomplete.");
    if (!mm || mm > 12 || !yy || 2000 + yy < 2026 || (2000 + yy === 2026 && mm < 12)) return setError("Your card's expiry date is in the past or incomplete.");
    if (digits(cvc).length < 3) return setError("Your card's security code is incomplete.");
    setPhase("processing");
    setTimeout(() => {
      const known = TEST_CARDS.find((c) => digits(c.number) === n);
      if (!known) {
        setPhase("form");
        setError("Your card was declined. This page is in test mode, so use one of the test cards listed below.");
      } else if (n.endsWith("9995")) {
        setPhase("form");
        setError("Your card has insufficient funds. Try a different card.");
      } else if (n.endsWith("3155")) {
        setPhase("bank");
      } else {
        finish({ brand: brandOf(n), last4: n.slice(-4), exp });
      }
    }, 1100);
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-paper scroll-thin">
      {/* Address bar, so the hand-off to a separate payment page is visible */}
      <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-paper-2 px-5 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 font-mono text-[12px] text-ink-2">
          <Lock className="h-3 w-3 shrink-0 text-moss" />
          <span className="truncate">pay.whisperflow.ai/c/{session}</span>
        </div>
        <Badge tone="ochre">Test mode</Badge>
      </div>

      <div className="mx-auto grid min-h-[calc(100vh-49px)] max-w-[1040px] lg:grid-cols-2">
        {/* Order summary */}
        <section className="px-8 py-12 lg:pr-14">
          {phase !== "done" && (
            <button onClick={cancel} className="flex items-center gap-2 text-[13.5px] text-ink-2 hover:text-ink">
              <ArrowLeft className="h-4 w-4" />
              <Logo size={20} /> Back to WhisperFlow
            </button>
          )}
          <div className="mt-10 text-[14px] text-ink-3">Subscribe to {planName}</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-[56px] leading-none">${total.toFixed(2)}</span>
            <span className="text-[14px] text-ink-3">{yearly ? "per year" : "per month"}</span>
          </div>

          <div className="mt-10 space-y-4 text-[14px]">
            <div className="flex justify-between gap-4">
              <div>
                <div className="font-medium">{planName}</div>
                <div className="text-[12.5px] text-ink-3">
                  Billed {yearly ? "yearly" : "monthly"}
                  {plan === "team" ? `, $${unit} a seat a month` : ""}
                </div>
                {plan === "team" && phase === "form" && (
                  <div className="mt-2 inline-flex items-center rounded-full border border-line bg-card">
                    <button type="button" aria-label="Fewer seats" className="px-3 py-1 text-ink-2 hover:text-ink" onClick={() => setSeats((n) => Math.max(2, n - 1))}>−</button>
                    <span className="min-w-[56px] text-center font-mono text-[12.5px]">{seats} seats</span>
                    <button type="button" aria-label="More seats" className="px-3 py-1 text-ink-2 hover:text-ink" onClick={() => setSeats((n) => Math.min(200, n + 1))}>+</button>
                  </div>
                )}
              </div>
              <span className="font-mono">${base.toFixed(2)}</span>
            </div>
            {phase === "form" && (
              <div>
                <input
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                  placeholder="Add promotion code"
                  className="h-9 w-56 rounded-lg border border-line bg-card px-3 text-[13px] uppercase outline-none placeholder:normal-case focus:border-ink"
                />
                {promo && <span className={cx("ml-3 text-[12.5px]", promoOk ? "text-moss" : "text-ink-3")}>{promoOk ? "20% off applied" : "Code not recognised"}</span>}
              </div>
            )}
            {promoOk && (
              <div className="flex justify-between text-moss">
                <span>FOUNDER20 (20% off)</span>
                <span className="font-mono">-${(base - total).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-4 font-medium">
              <span>Total due today</span>
              <span className="font-mono">${total.toFixed(2)}</span>
            </div>
            {!yearly && phase === "form" && (
              <button type="button" onClick={() => f.setCycle("annual")} className="text-[13px] font-medium text-vermilion hover:underline">
                Switch to yearly billing and save 20%
              </button>
            )}
          </div>
          <p className="mt-10 max-w-sm text-[12.5px] leading-relaxed text-ink-3">
            Renews automatically. Cancel or pause any time from Plan in WhisperFlow; your words, dictionary and history stay either way.
          </p>
        </section>

        {/* Payment */}
        <section className="border-line bg-card px-8 py-12 lg:border-l lg:pl-14">
          {phase === "done" && paid !== null ? (
            <div className="rise">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-moss-soft text-moss">
                <Check className="h-5 w-5" />
              </div>
              <h2 className="mt-5 font-display text-[38px] leading-tight">Payment received</h2>
              <p className="mt-2 text-[14.5px] text-ink-2">
                ${paid.toFixed(2)} paid to WhisperFlow. A receipt was sent to {f.email}.
              </p>
              <div className="mt-6 rounded-2xl bg-paper-2 p-4 text-[13.5px]">
                <div className="flex justify-between"><span className="text-ink-3">Plan</span><span>{planName}{plan === "team" ? `, ${seats} seats` : ""}</span></div>
                <div className="mt-1.5 flex justify-between"><span className="text-ink-3">Paid with</span><span>{f.card ? `${f.card.brand} •••• ${f.card.last4}` : ""}</span></div>
                <div className="mt-1.5 flex justify-between"><span className="text-ink-3">Next charge</span><span>{yearly ? "in 12 months" : "in 1 month"}</span></div>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button
                  size="lg"
                  onClick={() => {
                    f.closeCheckout();
                    f.setNav("plan");
                  }}
                >
                  Return to WhisperFlow
                </Button>
                {f.invoices[0] && (
                  <Button size="lg" variant="outline" onClick={() => downloadReceipt(f.invoices[0], f.email)}>
                    <Download className="h-4 w-4" /> Receipt
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={pay} noValidate>
              <div className="grid grid-cols-2 gap-2.5">
                {(["Apple Pay", "Google Pay"] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    disabled={phase !== "form"}
                    onClick={() => {
                      setWallet(w);
                      setPhase("wallet");
                    }}
                    className="h-11 rounded-lg bg-ink text-[14px] font-medium text-paper hover:bg-ink-2 disabled:opacity-40"
                  >
                    {w}
                  </button>
                ))}
              </div>
              <div className="my-6 flex items-center gap-3 text-[12px] text-ink-3">
                <span className="h-px flex-1 bg-line" /> Or pay with card <span className="h-px flex-1 bg-line" />
              </div>

              <label className="block text-[12.5px] font-medium text-ink-2">
                Email
                <input value={f.email} readOnly className="mt-1.5 h-10 w-full rounded-lg border border-line bg-paper-2 px-3 text-[14px] text-ink-2 outline-none" />
              </label>
              <div className="mt-4 text-[12.5px] font-medium text-ink-2">Card information</div>
              <div className="mt-1.5 overflow-hidden rounded-lg border border-line focus-within:border-ink">
                <input
                  aria-label="Card number"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="1234 1234 1234 1234"
                  value={number}
                  onChange={(e) => setNumber(groupCard(e.target.value))}
                  className="h-10 w-full border-b border-line bg-card px-3 font-mono text-[14px] outline-none"
                />
                <div className="grid grid-cols-2">
                  <input
                    aria-label="Expiry"
                    autoComplete="off"
                    placeholder="MM / YY"
                    value={exp}
                    onChange={(e) => {
                      const d = digits(e.target.value).slice(0, 4);
                      setExp(d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d);
                    }}
                    className="h-10 border-r border-line bg-card px-3 font-mono text-[14px] outline-none"
                  />
                  <input aria-label="Security code" autoComplete="off" placeholder="CVC" value={cvc} onChange={(e) => setCvc(digits(e.target.value).slice(0, 4))} className="h-10 bg-card px-3 font-mono text-[14px] outline-none" />
                </div>
              </div>
              <label className="mt-4 block text-[12.5px] font-medium text-ink-2">
                Name on card
                <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-line bg-card px-3 text-[14px] outline-none focus:border-ink" />
              </label>
              <label className="mt-4 block text-[12.5px] font-medium text-ink-2">
                Country or region
                <select value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-line bg-card px-3 text-[14px]">
                  {["Bangladesh", "India", "United States", "United Kingdom", "Germany", "Singapore"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>

              {error && <p className="mt-4 rounded-lg bg-vermilion-soft/70 px-3 py-2.5 text-[13px] text-vermilion">{error}</p>}

              <Button type="submit" size="lg" className="mt-6 w-full rounded-lg" disabled={phase !== "form"}>
                {phase === "processing" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                {phase === "processing" ? "Processing…" : `Subscribe · $${total.toFixed(2)}`}
              </Button>

              <div className="mt-6 rounded-xl border border-dashed border-line p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-[.12em] text-ink-3">Test cards (any future date, any CVC)</div>
                <div className="mt-2 space-y-1">
                  {TEST_CARDS.map((c) => (
                    <button
                      key={c.number}
                      type="button"
                      onClick={() => {
                        setNumber(c.number);
                        if (!exp) setExp("12 / 29");
                        if (!cvc) setCvc("123");
                        setError("");
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1 text-left text-[12.5px] hover:bg-paper-2"
                    >
                      <span className="font-mono">{c.number}</span>
                      <span className="text-ink-3">{c.result}</span>
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-6 text-center text-[11.5px] text-ink-3">Payments by Stripe · Test mode · No money moves</p>
            </form>
          )}
        </section>
      </div>

      {phase === "bank" && (
        <Sheet>
          <div className="flex items-center gap-2 text-[12px] text-ink-3">
            <ShieldCheck className="h-4 w-4" /> Test bank · secure verification
          </div>
          <h3 className="mt-3 text-[20px] font-semibold">Confirm this payment</h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">
            Your bank wants to check it&apos;s you before paying ${total.toFixed(2)} to WhisperFlow. In real life this is a code by text or a tap in your banking app.
          </p>
          <div className="mt-5 flex gap-2">
            <Button className="flex-1" onClick={() => finish({ brand: "Visa", last4: "3155", exp })}>Complete</Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setPhase("form");
                setError("We couldn't verify your card with your bank. Try again or use a different card.");
              }}
            >
              Fail
            </Button>
          </div>
        </Sheet>
      )}

      {phase === "wallet" && wallet && (
        <Sheet>
          <div className="text-[12px] text-ink-3">{wallet} · simulated</div>
          <h3 className="mt-3 text-[20px] font-semibold">Pay WhisperFlow ${total.toFixed(2)}</h3>
          <div className="mt-4 rounded-xl bg-paper-2 px-4 py-3 text-[13.5px]">
            <div className="flex justify-between"><span className="text-ink-3">Card</span><span>Visa •••• 4242</span></div>
            <div className="mt-1 flex justify-between"><span className="text-ink-3">Email</span><span>{f.email}</span></div>
          </div>
          <div className="mt-5 flex gap-2">
            <Button
              className="flex-1"
              onClick={() => {
                setPhase("processing");
                setTimeout(() => finish({ brand: `Visa via ${wallet}`, last4: "4242", exp: "12 / 29" }), 900);
              }}
            >
              {wallet === "Apple Pay" ? "Confirm with Touch ID" : "Continue"}
            </Button>
            <Button variant="ghost" onClick={() => setPhase("form")}>Cancel</Button>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function Sheet({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center bg-ink/40 p-6 backdrop-blur-[2px]">
      <div className="rise w-full max-w-[400px] rounded-2xl border border-line bg-card p-6 shadow-2xl">{children}</div>
    </div>
  );
}
