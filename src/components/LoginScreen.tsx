"use client";

import React, { useState } from "react";
import { ArrowRight, Check, Lock } from "lucide-react";
import { useFlow } from "../context/WhisperFlowContext";
import { DEMO } from "../lib/data";
import { Button, Field, Logo, Modal } from "./ui";

const BEFORE = "um so the deploy is done uh everything looks fine i'll look into the search page after lunch no wait after the standup";
const AFTER = "The deploy is done and everything looks fine. I'll look into the search page after the standup.";

export function LoginScreen() {
  const f = useFlow();
  const [email, setEmail] = useState(DEMO.email);
  const [password, setPassword] = useState(DEMO.password);
  const [onboard, setOnboard] = useState(true);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState<"Google" | "GitHub" | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() !== DEMO.email || password !== DEMO.password) {
      setError("That email and password don't match the demo account below.");
      return;
    }
    f.login(email.trim(), onboard);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.15fr_1fr]">
      <section className="relative hidden overflow-hidden bg-night p-14 text-paper lg:flex lg:flex-col">
        <div className="absolute -right-32 -top-32 h-[520px] w-[520px] rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(circle, #d9481f 0%, transparent 65%)" }} />
        <div className="relative flex items-center gap-3">
          <Logo size={30} inverted />
          <span className="font-display text-[28px]">WhisperFlow</span>
        </div>
        <div className="relative mt-auto max-w-xl">
          <h1 className="font-display text-[76px] leading-[.95] rise">
            Say it once.
            <br />
            <em className="text-vermilion">Send it clean.</em>
          </h1>
          <p className="mt-6 max-w-md text-[16px] leading-relaxed text-paper/65 rise rise-1">
            Hold a key and talk. WhisperFlow writes what you meant, in the app you&apos;re already in.
          </p>
          <div className="mt-12 space-y-3 rise rise-2">
            <div className="rounded-2xl border border-white/10 bg-white/[.04] p-5">
              <div className="mb-2 text-[11px] uppercase tracking-[.14em] text-paper/40">You say</div>
              <p className="text-[15px] italic leading-relaxed text-paper/55">&ldquo;{BEFORE}&rdquo;</p>
            </div>
            <div className="rounded-2xl bg-paper p-5 text-ink">
              <div className="mb-2 text-[11px] uppercase tracking-[.14em] text-ink-3">Slack gets</div>
              <p className="text-[16px] leading-relaxed">{AFTER}</p>
            </div>
          </div>
        </div>
        <p className="relative mt-10 text-[12px] text-paper/35">A prototype for a product take-home. Everything here is simulated in your browser.</p>
      </section>

      <section className="flex items-center justify-center p-8">
        <form onSubmit={submit} className="w-full max-w-sm rise">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h2 className="font-display text-[40px] leading-none">Sign in</h2>
          <p className="mt-2 text-[14px] text-ink-3">Use the demo account. It&apos;s filled in for you.</p>
          <div className="mt-8 space-y-4">
            <Field label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
            <Field label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            {error && <p className="text-[13px] text-vermilion">{error}</p>}
            <label className="flex items-center gap-2.5 text-[13.5px] text-ink-2">
              <input type="checkbox" checked={onboard} onChange={(e) => setOnboard(e.target.checked)} className="accent-[var(--color-ink)]" />
              Show the 4-step setup after signing in
            </label>
          </div>
          <Button type="submit" size="lg" className="mt-7 w-full">
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
          <div className="my-6 flex items-center gap-3 text-[12px] text-ink-3">
            <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button type="button" variant="outline" onClick={() => setProvider("Google")}>Google</Button>
            <Button type="button" variant="outline" onClick={() => setProvider("GitHub")}>GitHub</Button>
          </div>
          <div className="mt-8 rounded-2xl border border-dashed border-line p-4 font-mono text-[12px] leading-6 text-ink-2">
            {DEMO.email}
            <br />
            {DEMO.password}
          </div>
        </form>
      </section>
      {provider && <ProviderConsent provider={provider} onCancel={() => setProvider(null)} onAllow={() => f.login(DEMO.email, onboard)} />}
    </div>
  );
}

/** Simulated sign-in consent. No password is asked for here: the provider already knows you. */
function ProviderConsent({ provider, onCancel, onAllow }: { provider: "Google" | "GitHub"; onCancel: () => void; onAllow: () => void }) {
  const [busy, setBusy] = useState(false);
  const google = provider === "Google";
  const site = google ? "accounts.google.com" : "github.com/login/oauth";
  const gets = google ? ["Your name and profile picture", "Your email address"] : ["Your public profile", "Your email address (read-only)"];
  const not = google ? "your email, contacts, files or calendar" : "your repositories, code or organisations";
  return (
    <Modal open onClose={onCancel} width={460}>
      <div className="-m-2">
        <div className="flex items-center gap-2 rounded-t-2xl border border-line bg-paper-2 px-3 py-2 font-mono text-[11.5px] text-ink-3">
          <Lock className="h-3 w-3" /> https://{site}/… <span className="ml-auto font-sans text-[10.5px] uppercase tracking-[.12em]">Simulated</span>
        </div>
        <div className="rounded-b-2xl border border-t-0 border-line p-6">
          <h3 className="text-[19px] font-semibold leading-snug">Sign in to WhisperFlow with {provider}</h3>
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-line-2 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-display text-[16px] text-paper">{DEMO.name[0]}</div>
            <div className="min-w-0 text-[13.5px]">
              <div className="font-medium">{DEMO.name}</div>
              <div className="truncate text-ink-3">{DEMO.email}</div>
            </div>
          </div>
          <div className="mt-4 text-[13px] font-medium">{provider} will share with WhisperFlow:</div>
          <ul className="mt-1.5 space-y-1 text-[13px] text-ink-2">
            {gets.map((g) => (
              <li key={g} className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 text-moss" />{g}</li>
            ))}
          </ul>
          <p className="mt-3 text-[12.5px] text-ink-3">WhisperFlow can&apos;t see {not}.</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onClick={onCancel}>Cancel</Button>
            <Button
              disabled={busy}
              onClick={() => {
                setBusy(true);
                setTimeout(onAllow, 700);
              }}
            >
              {busy ? "Signing in…" : "Continue"}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
