"use client";

import React, { useRef, useState } from "react";
import { Check, Code2, Headphones, Keyboard, LayoutList, Mic, Play, Shield, Sparkles, TrendingUp } from "lucide-react";
import { useFlow } from "../context/WhisperFlowContext";
import { SCENARIOS } from "../lib/data";
import type { Onboarding as OnboardingState } from "../lib/types";
import { Button, cx, Eyebrow, Kbd, Modal } from "./ui";

const ROLES: { id: NonNullable<OnboardingState["role"]>; label: string; icon: React.ElementType }[] = [
  { id: "builder", label: "I build software", icon: Code2 },
  { id: "product", label: "Product or design", icon: LayoutList },
  { id: "sales", label: "Sales", icon: TrendingUp },
  { id: "support", label: "Support or success", icon: Headphones },
  { id: "other", label: "Something else", icon: Sparkles },
];

export function Onboarding() {
  const f = useFlow();
  const [step, setStep] = useState(0);
  const [mic, setMic] = useState(false);
  const [ax, setAx] = useState(false);
  const [fnFixed, setFnFixed] = useState(false);
  const [role, setRole] = useState<OnboardingState["role"]>(null);
  const [played, setPlayed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const sample = SCENARIOS.find((s) => s.id === "slack")!;
  const typing = 45;
  const wpm = Math.round((sample.marks.map((m) => m.text).join(" ").split(" ").length / sample.durationSec) * 60);

  const steps = ["Permissions", "Your key", "Your work", "First dictation"];
  const canNext = [mic && ax, fnFixed, !!role, played][step];

  return (
    <Modal open={f.showOnboarding} onClose={() => f.setShowOnboarding(false)} width={600}>
      <div className="mb-7 flex gap-1.5">
        {steps.map((s, i) => (
          <div key={s} className="flex-1">
            <div className={cx("h-1 rounded-full", i <= step ? "bg-ink" : "bg-paper-3")} />
            <div className={cx("mt-1.5 text-[11px]", i === step ? "text-ink" : "text-ink-3")}>{s}</div>
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="rise">
          <h2 className="font-display text-[34px] leading-tight">Two permissions, then you&apos;re talking.</h2>
          <p className="mt-2 text-[14.5px] text-ink-2">macOS asks for these once. We check them live and move on as soon as they&apos;re on.</p>
          <div className="mt-6 space-y-3">
            <Perm icon={Mic} title="Microphone" detail="So Flow can hear you while you hold the key. Nothing is recorded otherwise." on={mic} onGrant={() => setMic(true)} />
            <Perm icon={Shield} title="Accessibility" detail="So Flow can put text where your cursor is, in any app." on={ax} onGrant={() => setAx(true)} />
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="rise">
          <h2 className="font-display text-[34px] leading-tight">
            Hold <Kbd>Fn</Kbd> to talk.
          </h2>
          <p className="mt-2 text-[14.5px] text-ink-2">Hold it, speak, let go. Your text appears where the cursor is.</p>
          <div className={cx("mt-6 rounded-2xl border p-5", fnFixed ? "border-moss/40 bg-moss-soft/50" : "border-ochre/40 bg-ochre-soft/50")}>
            <div className="flex items-start gap-3">
              <Keyboard className={cx("mt-0.5 h-5 w-5", fnFixed ? "text-moss" : "text-ochre")} />
              <div className="flex-1 text-[14px]">
                {fnFixed ? (
                  <>Fn is free. You&apos;re set.</>
                ) : (
                  <>
                    <b>macOS uses Fn to show emoji on this Mac.</b> Set &ldquo;Press Fn key to&rdquo; to &ldquo;Do nothing&rdquo; so Flow can use it.
                  </>
                )}
              </div>
              {!fnFixed && (
                <Button size="sm" onClick={() => setFnFixed(true)}>
                  Open Keyboard settings
                </Button>
              )}
            </div>
          </div>
          <p className="mt-4 text-[12.5px] text-ink-3">Prefer another key? Right Option works too, in Settings.</p>
        </div>
      )}

      {step === 2 && (
        <div className="rise">
          <h2 className="font-display text-[34px] leading-tight">What do you write most?</h2>
          <p className="mt-2 text-[14.5px] text-ink-2">We&apos;ll add the words people in your role use, so they&apos;re spelled right from day one.</p>
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            {ROLES.map((r) => {
              const Icon = r.icon;
              return (
                <button key={r.id} onClick={() => setRole(r.id)} className={cx("flex items-center gap-3 rounded-2xl border p-4 text-left text-[14.5px] transition", role === r.id ? "border-ink bg-paper-2" : "border-line hover:border-ink-3")}>
                  <Icon className="h-5 w-5 text-ink-3" /> {r.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="rise">
          <h2 className="font-display text-[34px] leading-tight">Hear the difference.</h2>
          <p className="mt-2 text-[14.5px] text-ink-2">Someone talking the way people do, with an &ldquo;um&rdquo; and a change of mind. Press play.</p>
          <audio ref={audio} src={sample.audioUrl} onEnded={() => { setPlaying(false); setPlayed(true); }} />
          <div className="mt-6 space-y-3">
            <div className="rounded-2xl border border-dashed border-line p-4 text-[14px] italic text-ink-3">
              &ldquo;{sample.marks.map((m) => m.text).join(" ")}&rdquo;
            </div>
            <div className={cx("rounded-2xl p-4 text-[15px] leading-relaxed transition-all", played ? "bg-paper-2" : "bg-paper-2/40 text-ink-3")}>
              {played ? sample.output.casual : playing ? "Listening..." : "Clean text appears here."}
            </div>
          </div>
          <div className="mt-5 flex items-center gap-4">
            <Button
              onClick={() => {
                setPlaying(true);
                void audio.current?.play();
              }}
              disabled={playing}
            >
              <Play className="h-4 w-4" /> {played ? "Play again" : "Play"}
            </Button>
            {played && (
              <span className="text-[13.5px] text-ink-2">
                Spoken at <b>{wpm} words a minute</b>, about {(wpm / typing).toFixed(1)}× typing speed.
              </span>
            )}
          </div>
        </div>
      )}

      <div className="mt-8 flex items-center justify-between">
        <Button variant="ghost" onClick={() => (step === 0 ? f.setShowOnboarding(false) : setStep(step - 1))}>
          {step === 0 ? "Skip for now" : "Back"}
        </Button>
        <Button
          disabled={!canNext}
          onClick={() => {
            if (step < 3) setStep(step + 1);
            else {
              f.finishOnboarding(role, typing);
              setStep(0);
            }
          }}
        >
          {step < 3 ? "Continue" : "Start dictating"}
        </Button>
      </div>
      <Eyebrow className="mt-5 text-center">In the real app these steps check your Mac. Here they are simulated.</Eyebrow>
    </Modal>
  );
}

function Perm({ icon: Icon, title, detail, on, onGrant }: { icon: React.ElementType; title: string; detail: string; on: boolean; onGrant: () => void }) {
  return (
    <div className={cx("flex items-center gap-4 rounded-2xl border p-4", on ? "border-moss/40 bg-moss-soft/40" : "border-line")}>
      <Icon className={cx("h-5 w-5", on ? "text-moss" : "text-ink-3")} />
      <div className="flex-1">
        <div className="text-[14.5px] font-medium">{title}</div>
        <div className="text-[13px] text-ink-3">{detail}</div>
      </div>
      {on ? (
        <span className="flex items-center gap-1 text-[13px] font-medium text-moss">
          <Check className="h-4 w-4" /> On
        </span>
      ) : (
        <Button size="sm" variant="outline" onClick={onGrant}>
          Allow
        </Button>
      )}
    </div>
  );
}
