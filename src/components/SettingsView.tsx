"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { useFlow } from "../context/WhisperFlowContext";
import { LANGUAGES } from "../lib/data";
import { downloadFile } from "../lib/download";
import type { Settings } from "../lib/types";
import { Badge, Button, Card, cx, Eyebrow, Field, Kbd, Modal, PageHeader, Toggle } from "./ui";

function Row({ title, detail, children }: { title: React.ReactNode; detail?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-6 py-4">
      <div className="min-w-0 flex-1">
        <div className="text-[14.5px] font-medium">{title}</div>
        {detail && <div className="mt-0.5 text-[13px] leading-relaxed text-ink-3">{detail}</div>}
      </div>
      <div className="shrink-0 pt-0.5">{children}</div>
    </div>
  );
}

function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <Card className={cx("px-7 py-3 rise", className)}>
      <Eyebrow className="pb-1 pt-4">{title}</Eyebrow>
      <div className="divide-y divide-line-2">{children}</div>
    </Card>
  );
}

export function SettingsView() {
  const f = useFlow();
  const s = f.settings;
  const set = (p: Partial<Settings>) => f.updateSettings(p);
  const locked = s.teamPolicyLocked;
  const [app, setApp] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [typed, setTyped] = useState("");
  const toggleLanguage = (l: string) => {
    if (s.languages.includes(l)) {
      if (s.languages.length > 1) set({ languages: s.languages.filter((x) => x !== l) });
    } else if (s.languages.length < 3) set({ languages: [...s.languages, l] });
    else f.toast({ title: "Three languages at most", detail: "Remove one first. Fewer choices means fewer wrong guesses." });
  };
  const exportAll = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      account: { email: f.email, plan: f.plan },
      dictionary: f.dictionary,
      snippets: f.snippets,
      notes: f.notes,
      history: f.history,
      settings: s,
    };
    downloadFile(`whisperflow-export-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), "application/json");
    f.toast({ title: "Export downloaded", detail: `${f.dictionary.length} words, ${f.snippets.length} snippets, ${f.notes.length} notes and ${f.history.length} history items in one JSON file.` });
  };

  return (
    <div>
      <PageHeader title="Settings" lede="Shortcuts, microphone, and plain answers to what WhisperFlow hears, reads and keeps." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Section title="Shortcuts" className="rise-1">
            <Row title="Dictate" detail="Hold, talk, let go. The text lands where your cursor is.">
              <select value={s.dictateKey} onChange={(e) => set({ dictateKey: e.target.value as Settings["dictateKey"] })} className="h-9 rounded-xl border border-line bg-card px-3 text-sm">
                <option value="Fn">Hold Fn</option>
                <option value="Right Option">Hold Right Option</option>
              </select>
            </Row>
            {[
              ["Hands-free", "Talk without holding a key. Press again to stop.", ["Fn", "Space"]],
              ["Command", "Edit selected text by voice.", ["Fn", "Ctrl"]],
              ["Quick Capture", "Save a thought to Notes, from anywhere.", ["Fn", "Shift"]],
              ["Cancel", "Stop listening and insert nothing.", ["Esc"]],
            ].map(([t, d, keys]) => (
              <Row key={t as string} title={t} detail={d}>
                <span className="flex gap-1">{(keys as string[]).map((k) => <Kbd key={k}>{k}</Kbd>)}</span>
              </Row>
            ))}
            <p className="pb-3 pt-1 text-[12.5px] text-ink-3">
              If macOS uses Fn for emoji or for its own dictation, set &ldquo;Press Fn key to&rdquo; to &ldquo;Do nothing&rdquo; in System Settings &gt; Keyboard. Onboarding checks this for you.
            </p>
          </Section>

          <Section title="Microphone" className="rise-2">
            <Row title="Input" detail="Flow uses this microphone whenever you dictate.">
              <select value={s.microphone} onChange={(e) => set({ microphone: e.target.value })} className="h-9 rounded-xl border border-line bg-card px-3 text-sm">
                {["MacBook Pro Microphone", "AirPods Pro", "Studio Display Microphone"].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </Row>
            {s.microphone === "AirPods Pro" && (
              <div className="my-3 rounded-xl bg-ochre-soft p-3.5 text-[13px] leading-relaxed text-ochre">
                Bluetooth headphones drop to call-quality audio while their microphone is on, which costs accuracy. The built-in microphone usually does better.
              </div>
            )}
            <Row title="Learn from my edits" detail="When you fix a word right after dictating, Flow offers to add it to your dictionary. The check runs on this Mac.">
              <Toggle label="Learn from edits" on={s.learnFromEdits} onChange={(v) => set({ learnFromEdits: v })} />
            </Row>
          </Section>

          <Section title="Languages" className="rise-3">
            <Row title="Languages you speak" detail="Pick up to three. Flow listens for these and writes each in its own script.">
              <span className="text-[12.5px] text-ink-3">{s.languages.length} of 3</span>
            </Row>
            <div className="flex flex-wrap gap-1.5 pb-4">
              {LANGUAGES.map((l) => {
                const on = s.languages.includes(l);
                return (
                  <button key={l} onClick={() => toggleLanguage(l)} aria-pressed={on} className={cx("rounded-full border px-3 py-1 text-[12.5px] transition", on ? "border-ink bg-ink text-paper" : "border-line text-ink-2 hover:border-ink-3")}>
                    {l}
                  </button>
                );
              })}
            </div>
            <Row title="Detect the language as I speak" detail="Switch languages mid-sentence and Flow follows. Off means Flow assumes your first language every time.">
              <Toggle label="Detect language" disabled={s.languages.length < 2} on={s.autoDetectLanguage && s.languages.length > 1} onChange={(v) => set({ autoDetectLanguage: v })} />
            </Row>
          </Section>

          <Section title="Demo controls" className="rise-3">
            <Row title="Make speech vendor A slow" detail="Shows the failover: vendor B finishes the dictation and the note on Try it says so.">
              <Toggle label="Simulate a slow vendor" on={s.simulateSlowVendor} onChange={(v) => set({ simulateSlowVendor: v })} />
            </Row>
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Data and privacy" className="rise-2">
            {locked && (
              <div className="my-3 flex items-center gap-2 rounded-xl bg-moss-soft p-3 text-[13px] text-moss">
                <Badge tone="moss">Team</Badge> Your team admin locked training off and no retention on.
              </div>
            )}
            <Row title="What Flow hears" detail="Audio only while you hold the key or hands-free is on. It's discarded after transcription unless cloud history is on.">
              <span className="text-[12.5px] text-ink-3">Always</span>
            </Row>
            <Row title="Context awareness" detail="Reads the app's name and a little text around your cursor so names and capitals come out right. Never password fields. Never screenshots.">
              <Toggle label="Context awareness" on={s.contextAwareness} onChange={(v) => set({ contextAwareness: v })} />
            </Row>
            {s.contextAwareness && (
              <div className="pb-4">
                <div className="mb-2 text-[12.5px] text-ink-2">Never read context in:</div>
                <div className="flex flex-wrap gap-1.5">
                  {s.contextOffApps.map((a) => (
                    <span key={a} className="inline-flex items-center gap-1 rounded-full bg-paper-2 py-1 pl-3 pr-1.5 text-[12.5px]">
                      {a}
                      <button aria-label={`Allow ${a}`} onClick={() => set({ contextOffApps: s.contextOffApps.filter((x) => x !== a) })} className="rounded-full p-0.5 hover:bg-paper-3">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <form
                    className="inline-flex"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (app.trim()) set({ contextOffApps: [...s.contextOffApps, app.trim()] });
                      setApp("");
                    }}
                  >
                    <input value={app} onChange={(e) => setApp(e.target.value)} placeholder="Add an app" className="h-7 w-28 rounded-full border border-dashed border-line bg-transparent px-3 text-[12.5px] outline-none focus:border-ink" />
                    <button aria-label="Add app" className="ml-1 text-ink-3 hover:text-ink">
                      <Plus className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </div>
            )}
            <Row title="Help improve WhisperFlow" detail="Shares your dictations to improve accuracy for everyone. You chose this at first run; change it any time.">
              <Toggle label="Help improve WhisperFlow" disabled={locked} on={s.improveModel} onChange={(v) => set({ improveModel: v })} />
            </Row>
            <Row title="Cloud history" detail="Keep history and audio in your account so you see it on every device. Audio is deleted after 14 days.">
              <Toggle label="Cloud history" disabled={s.noRetention} on={s.cloudHistory && !s.noRetention} onChange={(v) => set({ cloudHistory: v })} />
            </Row>
            <Row title="No-retention mode" detail="Nothing is kept on our servers, and speech vendors are called under zero-retention terms. Recordings and raw transcripts are discarded; the text you sent stays in History on this Mac only.">
              <Toggle
                label="No-retention mode"
                disabled={locked}
                on={s.noRetention}
                onChange={(v) => {
                  set({ noRetention: v, ...(v ? { cloudHistory: false } : {}) });
                  f.toast({ title: v ? "No-retention mode on" : "No-retention mode off", detail: v ? "Recordings and raw transcripts are discarded. The text you send is kept on this Mac only." : undefined });
                }}
              />
            </Row>
            <Row title="Sensitive apps" detail={`Flow never listens or reads in password fields, and stays off in: ${s.sensitiveApps.join(", ")}.`}>
              <span className="text-[12.5px] text-ink-3">{s.sensitiveApps.length} apps</span>
            </Row>
          </Section>

          <Section title="Your data" className="rise-3">
            <Row title="Download everything" detail="Your dictionary, snippets, notes, history and settings as one JSON file, ready to open or move elsewhere.">
              <Button size="sm" variant="outline" onClick={exportAll}>
                Export
              </Button>
            </Row>
            <Row title="Delete my account" detail="Removes your account and all data within 24 hours. You get an email when it's done.">
              <Button size="sm" variant="ghost" className="text-vermilion" onClick={() => setConfirmDelete(true)}>
                Delete
              </Button>
            </Row>
          </Section>
          <Modal
            open={confirmDelete}
            onClose={() => {
              setConfirmDelete(false);
              setTyped("");
            }}
            width={460}
          >
            <Eyebrow>Delete account</Eyebrow>
            <h2 className="mt-2 font-display text-[30px] leading-tight">This can&apos;t be undone.</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
              Your {f.dictionary.length} dictionary words, {f.snippets.length} snippets, {f.notes.length} notes and {f.history.length} history items are deleted within 24 hours.
              {f.plan !== "free" && " Your subscription ends today and is not renewed."} Export first if you want a copy.
            </p>
            <div className="mt-5">
              <Field label='Type DELETE to confirm' value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
            </div>
            <div className="mt-6 flex justify-between gap-2">
              <Button variant="outline" onClick={exportAll}>Export first</Button>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setConfirmDelete(false);
                    setTyped("");
                  }}
                >
                  Keep my account
                </Button>
                <Button variant="accent" disabled={typed.trim() !== "DELETE"} onClick={f.resetDemo}>
                  Delete everything
                </Button>
              </div>
            </div>
            <p className="mt-4 text-[12px] text-ink-3">In this prototype, deleting clears the demo data in your browser and signs you out.</p>
          </Modal>
        </div>
      </div>
    </div>
  );
}
