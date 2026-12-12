"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Lock, Mic, Paperclip, Play, RotateCcw, Square, Undo2 } from "lucide-react";
import { useFlow } from "../../context/WhisperFlowContext";
import { CAPTURE_SAMPLE, COMMAND_DRAFT, COMMANDS, DEMO, SCENARIOS, STYLE_GROUP, TOOLS } from "../../lib/data";
import { countWords, detectLearn, genericCommand, markLive, rawOf, renderMarks } from "../../lib/engine";
import type { AppKind, Mark, Mode, StyleTone } from "../../lib/types";
import { Badge, Button, Card, cx, Eyebrow, Kbd, Segmented } from "../ui";
import { MarkText } from "../MarkText";
import { Stage, type FlowState } from "./Stage";

const MEETING_NOW = "Northwind weekly sync";

const TONES: { value: StyleTone; label: string }[] = [
  { value: "formal", label: "Formal" },
  { value: "casual", label: "Casual" },
  { value: "very_casual", label: "Very casual" },
];
const GROUP_LABEL = { chat: "Chat", email: "Email", work: "Work" } as const;
/** Wall-clock milliseconds, used only inside event handlers and animation frames. */
const now = () => performance.now();
const PLACEHOLDER: Record<AppKind, string> = {
  agent: "Plan, search, build anything",
  chat: "Message #release",
  helpdesk: "Reply to Maria",
  mail: "",
  crm: "Describe the call",
};

type SpeechRec = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

export function HomeView() {
  const f = useFlow();
  const mode = f.homeMode;
  const setMode = f.setHomeMode;
  const [typedSpeech, setTypedSpeech] = useState("");
  const [attached, setAttached] = useState<string | null>(null);
  const typedRef = useRef<HTMLInputElement | null>(null);
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
  const group = STYLE_GROUP[scenario.app];
  const tone = f.settings.styles[group];

  const [flow, setFlow] = useState<FlowState>("idle");
  const [levels, setLevels] = useState([0.2, 0.2, 0.2, 0.2, 0.2]);
  const [ghost, setGhost] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [composer, setComposer] = useState("");
  const [inserted, setInserted] = useState("");
  const [marks, setMarks] = useState<Mark[] | null>(null);
  const [run, setRun] = useState<{ source: "sample" | "mic" | "typed"; seconds: number; words: number; historyId: string | null; slow: boolean } | null>(null);
  const [flash, setFlash] = useState(false);
  const [micOn, setMicOn] = useState(false);

  // command mode
  const [draft, setDraft] = useState(COMMAND_DRAFT);
  const [preview, setPreview] = useState<{ text: string; spoken: string } | null>(null);
  const [undo, setUndo] = useState<string | null>(null);
  const [typed, setTyped] = useState("");

  // capture mode
  const [captured, setCaptured] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<{ ctx: AudioContext; analyser: AnalyserNode } | null>(null);
  const rafRef = useRef<number | null>(null);
  const recRef = useRef<SpeechRec | null>(null);
  const micText = useRef("");
  const micStart = useRef(0);
  const editTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggested = useRef(new Set<string>());

  const stopMeters = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setLevels([0.2, 0.2, 0.2, 0.2, 0.2]);
  };

  const startMeters = useCallback((start: number, live: boolean) => {
    const buf = new Uint8Array(64);
    const tick = () => {
      const a = ctxRef.current?.analyser;
      if (a && !live) {
        a.getByteFrequencyData(buf);
        const bands = [2, 5, 9, 14, 20].map((b) => Math.min(1, (buf[b] / 255) * 1.35));
        setLevels(bands);
      } else {
        setLevels((l) => l.map(() => 0.25 + Math.random() * 0.7));
      }
      setElapsed((now() - start) / 1000);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => () => {
    stopMeters();
    audioRef.current?.pause();
  }, []);

  const resetRun = () => {
    audioRef.current?.pause();
    stopMeters();
    setFlow("idle");
    setGhost("");
    setComposer("");
    setInserted("");
    setMarks(null);
    setRun(null);
    setPreview(null);
    setCaptured(false);
    suggested.current.clear();
  };

  const pickScenario = (id: string) => {
    setScenarioId(id);
    resetRun();
  };
  const pickMode = (m: Mode) => {
    setMode(m);
    resetRun();
  };

  /** Plays a clip as if the user were speaking it, streaming the words into the ghost line. */
  const playAsSpeech = (url: string, spokenText: string, onDone: (seconds: number) => void) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!ctxRef.current) {
      try {
        const ctx = new AudioContext();
        const src = ctx.createMediaElementSource(audio);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        src.connect(analyser);
        analyser.connect(ctx.destination);
        ctxRef.current = { ctx, analyser };
      } catch {
        // Meter falls back to a simulated level.
      }
    }
    void ctxRef.current?.ctx.resume();
    audio.src = url;
    audio.currentTime = 0;
    const words = spokenText.split(" ");
    audio.ontimeupdate = () => {
      const share = audio.duration ? audio.currentTime / audio.duration : 0;
      const shown = words.slice(0, Math.ceil(share * words.length));
      setGhost(shown.slice(-9).join(" "));
    };
    audio.onended = () => {
      stopMeters();
      onDone(audio.duration || 0);
    };
    setFlow("listening");
    setElapsed(0);
    startMeters(now(), false);
    void audio.play();
  };

  const finishDictation = (m: Mark[], text: string, seconds: number, source: "sample" | "mic" | "typed", audioUrl?: string) => {
    const slow = f.settings.simulateSlowVendor;
    setFlow("working");
    setGhost("");
    setTimeout(() => {
      const words = countWords(text);
      const res = f.record({ mode: "dictate", appName: scenario.appName, raw: rawOf(m), text, words, seconds: Math.round(seconds), audioUrl, edited: false });
      setMarks(m);
      if (!res.allowed) {
        setFlow("blocked");
        setRun(null);
        return;
      }
      setComposer(text);
      setInserted(text);
      setRun({ source, seconds, words, historyId: res.id, slow });
      setFlow("done");
      setFlash(true);
      setTimeout(() => setFlash(false), 900);
      setTimeout(() => setFlow((s) => (s === "done" ? "idle" : s)), 2200);
    }, slow ? 1300 : 550);
  };

  const playSample = () => {
    if (flow === "listening" || flow === "working") return;
    setComposer("");
    setMarks(null);
    setRun(null);
    suggested.current.clear();
    if (f.plan === "free" && f.words >= f.limit) {
      f.openPaywall("blocked");
      return;
    }
    playAsSpeech(scenario.audioUrl, rawOf(scenario.marks), (secs) => finishDictation(scenario.marks, scenario.output[tone], secs, "sample", scenario.audioUrl));
  };

  /* ---------- typed speech and attached recordings (no microphone needed) ---------- */
  const submitTyped = () => {
    const raw = typedSpeech.trim();
    if (!raw || flow === "listening" || flow === "working") return;
    if (f.plan === "free" && f.words >= f.limit) {
      f.openPaywall("blocked");
      return;
    }
    setComposer("");
    setMarks(null);
    setRun(null);
    suggested.current.clear();
    const m = markLive(raw, f.dictionary, f.snippets);
    finishDictation(m, renderMarks(m, scenario.app, tone, DEMO.firstName), (countWords(raw) / 150) * 60, "typed");
    setTypedSpeech("");
    setAttached(null);
  };
  const onAttach = (file?: File) => {
    if (!file || flow === "listening" || flow === "working") return;
    const url = URL.createObjectURL(file);
    playAsSpeech(url, "", () => {
      setFlow("idle");
      setAttached(file.name);
      f.toast({ title: "Recording played", detail: "The real product sends it to the speech service. Here, type what it says and press Insert." });
      setTimeout(() => typedRef.current?.focus(), 50);
    });
  };

  const stopSample = () => {
    audioRef.current?.pause();
    stopMeters();
    setFlow("idle");
    setGhost("");
  };

  /* ---------- live microphone (Web Speech API) ---------- */
  const micDown = () => {
    if (flow === "listening" || flow === "working") return;
    const W = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    const Rec = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Rec) {
      f.toast({ title: "Live speech isn't available in this browser", detail: "Use Chrome or Edge, or play one of the samples." });
      return;
    }
    if (f.plan === "free" && f.words >= f.limit) {
      f.openPaywall("blocked");
      return;
    }
    setComposer("");
    setMarks(null);
    setRun(null);
    micText.current = "";
    const rec = new Rec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";
    rec.onresult = (e) => {
      let all = "";
      for (let i = 0; i < e.results.length; i++) all += e.results[i][0].transcript + " ";
      micText.current = all.trim();
      setGhost(micText.current.split(" ").slice(-9).join(" "));
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed") f.toast({ title: "Microphone blocked", detail: "Allow microphone access for this page, then try again." });
    };
    recRef.current = rec;
    setMicOn(true);
    micStart.current = now();
    setFlow("listening");
    startMeters(now(), true);
    rec.start();
  };

  const micUp = () => {
    const rec = recRef.current;
    if (!rec) return;
    recRef.current = null;
    setMicOn(false);
    const seconds = (now() - micStart.current) / 1000;
    rec.onend = () => {
      stopMeters();
      const raw = micText.current;
      if (!raw) {
        setFlow("idle");
        setGhost("");
        f.toast({ title: "No speech heard", detail: "Hold the button while you talk, then let go." });
        return;
      }
      if (mode === "capture") {
        finishCapture(raw, seconds);
        return;
      }
      const m = markLive(raw, f.dictionary, f.snippets);
      finishDictation(m, renderMarks(m, scenario.app, tone, DEMO.firstName), seconds, "mic");
    };
    rec.stop();
  };

  /* ---------- edits and learning ---------- */
  const onEdit = (v: string) => {
    setComposer(v);
    if (!run || !inserted) return;
    if (editTimer.current) clearTimeout(editTimer.current);
    editTimer.current = setTimeout(() => {
      if (v === inserted) return;
      if (run.historyId) f.markEdited(run.historyId);
      if (!f.settings.learnFromEdits) return;
      const hit = detectLearn(inserted, v, f.dictionary);
      if (hit && !suggested.current.has(hit.to)) {
        suggested.current.add(hit.to);
        f.toast({
          title: `Learn "${hit.to}"?`,
          detail: `You changed "${hit.from}" to "${hit.to}". Next time Flow will write it your way.`,
          action: { label: "Add to dictionary", run: () => f.addWord({ term: hit.to, soundsLike: hit.from.toLowerCase(), scope: "personal", learned: true }) },
        });
      }
    }, 900);
  };

  const setTone = (t: StyleTone) => {
    f.updateSettings({ styles: { ...f.settings.styles, [group]: t } });
    if (run && marks) {
      const text = run.source === "sample" ? scenario.output[t] : renderMarks(marks, scenario.app, t, DEMO.firstName);
      setComposer(text);
      setInserted(text);
    }
  };

  /* ---------- command mode ---------- */
  const canCommand = f.plan !== "free";
  const runCommand = (spoken: string, result: string, audioUrl?: string) => {
    if (!canCommand || flow === "listening" || flow === "working") return;
    setPreview(null);
    const done = () => {
      setFlow("working");
      setGhost("");
      setTimeout(() => {
        setPreview({ text: result, spoken });
        setFlow("idle");
      }, 650);
    };
    if (audioUrl) {
      playAsSpeech(audioUrl, spoken, done);
    } else {
      setFlow("listening");
      setGhost(spoken);
      const start = now();
      startMeters(start, true);
      setTimeout(() => {
        stopMeters();
        done();
      }, 1300);
    }
  };
  const accept = useCallback(() => {
    if (!preview) return;
    setUndo(draft);
    setDraft(preview.text);
    f.record({ mode: "command", appName: "Gmail", raw: preview.spoken, text: preview.text, words: countWords(preview.spoken), seconds: 2, edited: false });
    setPreview(null);
    setFlash(true);
    setTimeout(() => setFlash(false), 900);
  }, [preview, draft, f]);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        e.preventDefault();
        accept();
      }
      if (e.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview, accept]);

  /* ---------- quick capture ---------- */
  const finishCapture = (raw: string, seconds: number) => {
    setFlow("working");
    setGhost("");
    setTimeout(() => {
      const isSample = raw === CAPTURE_SAMPLE.raw;
      const text = isSample ? CAPTURE_SAMPLE.note.text : renderMarks(markLive(raw, f.dictionary, f.snippets), "crm", "casual", DEMO.firstName);
      const res = f.record({ mode: "capture", appName: "Quick Capture", raw, text, words: countWords(text), seconds: Math.round(seconds), audioUrl: isSample ? CAPTURE_SAMPLE.audioUrl : undefined, edited: false });
      if (!res.allowed) {
        setFlow("blocked");
        return;
      }
      const base = isSample ? CAPTURE_SAMPLE.note.title : text.split(" ").slice(0, 5).join(" ");
      f.addNote({
        // With the calendar connected, the note carries the meeting it was captured in.
        title: f.connections.gcal ? `${base} · ${MEETING_NOW}` : base,
        text,
        tag: isSample ? CAPTURE_SAMPLE.note.tag : "Idea",
        items: isSample ? CAPTURE_SAMPLE.note.items.map((t, i) => ({ id: `ci${Date.now()}${i}`, text: t, done: false })) : [],
      });
      setCaptured(true);
      setFlow("done");
      setTimeout(() => setFlow((s) => (s === "done" ? "idle" : s)), 2200);
    }, 600);
  };
  const playCapture = () => {
    if (flow === "listening" || flow === "working") return;
    setCaptured(false);
    if (f.plan === "free" && f.words >= f.limit) {
      f.openPaywall("blocked");
      return;
    }
    playAsSpeech(CAPTURE_SAMPLE.audioUrl, CAPTURE_SAMPLE.raw, (s) => finishCapture(CAPTURE_SAMPLE.raw, s));
  };

  /* ---------- composer node for the stage ---------- */
  const textTone = scenario.app === "agent" ? "text-white/30" : "text-black/30";
  let composerNode: React.ReactNode;
  if (mode === "command") {
    composerNode = (
      <div className={cx("relative transition-colors", flash && "bg-vermilion-soft/60")}>
        <span className={cx(!preview && canCommand ? "bg-[#c8dbff]" : "", "whitespace-pre-wrap")}>{draft}</span>
      </div>
    );
  } else if (composer || run) {
    composerNode = (
      <textarea
        aria-label="Text in the app"
        value={composer}
        onChange={(e) => onEdit(e.target.value)}
        rows={3}
        style={{ fieldSizing: "content" } as React.CSSProperties}
        className={cx("block w-full resize-none bg-transparent leading-relaxed text-inherit outline-none transition-colors", flash && "bg-vermilion-soft/50")}
      />
    );
  } else {
    composerNode = <span className={cx(textTone, flow === "listening" && "caret")}>{PLACEHOLDER[scenario.app]}</span>;
  }

  const overlay =
    mode === "command" && preview ? (
      <div className="rise absolute inset-x-6 bottom-20 rounded-2xl border border-black/10 bg-white p-4 text-[13px] text-black/85 shadow-2xl">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-black/40">Preview · &ldquo;{preview.spoken}&rdquo;</span>
          <Badge tone="ochre">Beta</Badge>
        </div>
        <div className="max-h-40 overflow-y-auto whitespace-pre-wrap leading-relaxed scroll-thin">{preview.text}</div>
        <div className="mt-3 flex items-center gap-2">
          <Button size="sm" onClick={accept}>
            Accept <Kbd dark>Tab</Kbd>
          </Button>
          <Button size="sm" variant="outline" onClick={() => setPreview(null)}>
            Reject <Kbd>Esc</Kbd>
          </Button>
          <span className="ml-auto text-[11.5px] text-black/40">Nothing changes until you accept.</span>
        </div>
      </div>
    ) : mode === "capture" && captured ? (
      <div className="rise absolute right-4 top-4 w-72 rounded-2xl border border-black/10 bg-white/95 p-4 text-[12.5px] shadow-2xl backdrop-blur">
        <div className="mb-1 flex items-center justify-between">
          <span className="font-semibold text-black/85">Saved to Notes</span>
          <span className="text-[11px] text-black/40">just now</span>
        </div>
        <div className="text-black/65">{f.notes[0]?.title} · {f.notes[0]?.items.length || 0} action items</div>
      </div>
    ) : null;

  const stageApp = mode === "capture" ? "browser" : mode === "command" ? "mail" : scenario.app;
  const stageName = mode === "capture" ? "Arc" : mode === "command" ? "Gmail" : scenario.appName;
  const busy = flow === "listening" || flow === "working";

  return (
    <div className="space-y-6">
      <audio ref={audioRef} preload="auto" className="hidden" />
      <div className="flex flex-wrap items-end justify-between gap-6 rise">
        <div>
          <h1 className="font-display text-[46px] leading-[1.02]">
            Say it once. <em className="text-vermilion">Send it clean.</em>
          </h1>
          <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-ink-2">
            Talk the way you think. WhisperFlow removes the ums, keeps your last word when you change your mind, spells your names right, and writes for the app you&apos;re in.
          </p>
        </div>
        <Segmented<Mode>
          value={mode}
          onChange={pickMode}
          options={[
            { value: "dictate", label: <span className="flex items-center gap-1.5">Dictate <Kbd>Fn</Kbd></span> },
            { value: "command", label: <span className="flex items-center gap-1.5">Command <Kbd>Fn ⌃</Kbd></span> },
            { value: "capture", label: <span className="flex items-center gap-1.5">Capture <Kbd>Fn ⇧</Kbd></span> },
          ]}
        />
      </div>

      {mode === "dictate" && (
        <div className="flex flex-wrap gap-2 rise rise-1">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => pickScenario(s.id)}
              disabled={busy}
              className={cx(
                "group rounded-2xl border px-4 py-2.5 text-left transition-all disabled:opacity-60",
                s.id === scenarioId ? "border-ink bg-ink text-paper" : "border-line bg-card hover:border-ink-3"
              )}
            >
              <div className={cx("text-[11px] font-medium", s.id === scenarioId ? "text-paper/60" : "text-ink-3")}>
                {s.who} · {s.appName}
              </div>
              <div className="text-[14px] font-medium">{s.label}</div>
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4 rise rise-2">
          <Stage
            app={stageApp}
            appName={stageName}
            flow={flow}
            levels={levels}
            ghost={ghost}
            seconds={elapsed}
            composer={composerNode}
            overlay={overlay}
          />

          {/* controls */}
          <div className="flex flex-wrap items-center gap-3">
            {mode === "dictate" && (
              <>
                {flow === "listening" && !micOn ? (
                  <Button size="lg" variant="outline" onClick={stopSample}>
                    <Square className="h-4 w-4" /> Stop
                  </Button>
                ) : (
                  <Button size="lg" onClick={playSample} disabled={busy}>
                    <Play className="h-4 w-4" /> Play sample
                  </Button>
                )}
                <MicButton onDown={micDown} onUp={micUp} active={micOn} disabled={flow === "working"} />
                {run && (
                  <Button variant="ghost" size="sm" onClick={resetRun}>
                    <RotateCcw className="h-3.5 w-3.5" /> Clear
                  </Button>
                )}
                <span className="ml-auto text-[12.5px] text-ink-3">The sample is a recording of someone talking, with real ums and corrections.</span>
                <form
                  className="flex w-full items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitTyped();
                  }}
                >
                  <input
                    ref={typedRef}
                    value={typedSpeech}
                    onChange={(e) => setTypedSpeech(e.target.value)}
                    placeholder={attached ? `Type what ${attached} says; this prototype has no speech service` : "No microphone? Type what you'd say, ums and all: \"um so the deploy is done uh after lunch no wait after the standup\""}
                    className="h-10 flex-1 rounded-full border border-line bg-card px-4 text-[13.5px] outline-none focus:border-ink"
                  />
                  <Button type="submit" variant="soft" disabled={busy || !typedSpeech.trim()}>
                    Insert
                  </Button>
                  <label className={cx("inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] text-ink-2 hover:bg-paper-2", busy && "pointer-events-none opacity-40")}>
                    <Paperclip className="h-3.5 w-3.5" /> Attach a recording
                    <input type="file" accept="audio/*" className="hidden" onChange={(e) => onAttach(e.target.files?.[0])} />
                  </label>
                </form>
              </>
            )}
            {mode === "command" && (
              <div className="w-full space-y-3">
                {!canCommand ? (
                  <Card className="flex items-center gap-4 p-4">
                    <Lock className="h-5 w-5 text-ink-3" />
                    <div className="flex-1 text-[14px]">
                      <div className="font-medium">Command Mode is part of Pro.</div>
                      <div className="text-ink-3">Start a 14-day trial. No card needed.</div>
                    </div>
                    <Button onClick={f.startTrial}>Start free trial</Button>
                  </Card>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {COMMANDS.map((c) => (
                        <Button key={c.id} variant="outline" size="sm" disabled={busy} onClick={() => runCommand(c.spoken, c.result, c.audioUrl)}>
                          {c.audioUrl && <Play className="h-3 w-3" />} &ldquo;{c.label}&rdquo;
                        </Button>
                      ))}
                    </div>
                    <form
                      className="flex gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (typed.trim()) runCommand(typed.trim(), genericCommand(draft));
                        setTyped("");
                      }}
                    >
                      <input
                        value={typed}
                        onChange={(e) => setTyped(e.target.value)}
                        placeholder="Or type what you'd say, e.g. 'cut the fluff'"
                        className="h-10 flex-1 rounded-full border border-line bg-card px-4 text-sm outline-none focus:border-ink"
                      />
                      <Button type="submit" variant="soft" disabled={busy || !typed.trim()}>
                        Run
                      </Button>
                      {undo && (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => {
                            setDraft(undo);
                            setUndo(null);
                          }}
                        >
                          <Undo2 className="h-4 w-4" /> Undo
                        </Button>
                      )}
                    </form>
                  </>
                )}
              </div>
            )}
            {mode === "capture" && (
              <>
                <Button size="lg" onClick={playCapture} disabled={busy}>
                  <Play className="h-4 w-4" /> Play sample
                </Button>
                <MicButton onDown={micDown} onUp={micUp} active={micOn} disabled={flow === "working"} />
                <span className="ml-auto text-[12.5px] text-ink-3">No cursor needed. The thought lands in Notes with its to-dos pulled out.</span>
              </>
            )}
          </div>
        </div>

        <aside className="space-y-4 rise rise-3">
          {mode === "dictate" && <DictateSide marks={marks} run={run} appName={scenario.appName} group={group} tone={tone} setTone={setTone} typingWpm={f.onboarding.typingWpm} />}
          {mode === "command" && <CommandSide />}
          {mode === "capture" && <CaptureSide captured={captured} />}
        </aside>
      </div>
    </div>
  );
}

function MicButton({ onDown, onUp, active, disabled }: { onDown: () => void; onUp: () => void; active: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onDown();
      }}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      className={cx(
        "inline-flex h-12 select-none items-center gap-2 rounded-full border px-6 text-[15px] font-medium transition-all disabled:opacity-40",
        active ? "pulse-ring border-vermilion bg-vermilion text-white" : "border-line bg-card text-ink hover:border-ink-3"
      )}
    >
      <Mic className="h-4 w-4" /> {active ? "Listening, let go to insert" : "Hold to talk"}
    </button>
  );
}

function DictateSide({
  marks,
  run,
  appName,
  group,
  tone,
  setTone,
  typingWpm,
}: {
  marks: Mark[] | null;
  run: { seconds: number; words: number; slow: boolean } | null;
  appName: string;
  group: "chat" | "email" | "work";
  tone: StyleTone;
  setTone: (t: StyleTone) => void;
  typingWpm: number;
}) {
  if (!marks || !run) {
    return (
      <Card className="p-6">
        <Eyebrow>How to try it</Eyebrow>
        <ol className="mt-4 space-y-4 text-[14px] leading-relaxed text-ink-2">
          {[
            ["Pick a task", "Two are for people who build software, three for sales and support teams."],
            ["Play the sample, or hold to talk", "In the real app you hold Fn in any app. Here the sample plays as if you were speaking."],
            ["Read what Flow did", "Your words appear here with every edit marked, like a proofreader's page."],
            ["Change a word in the app", "Fix a name and Flow offers to learn it."],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span className="font-display text-[22px] leading-none text-vermilion">{i + 1}</span>
              <span>
                <span className="font-medium text-ink">{t}.</span> {d}
              </span>
            </li>
          ))}
        </ol>
      </Card>
    );
  }
  const fillers = marks.filter((m) => m.kind === "filler");
  const retracted = marks.filter((m) => m.kind === "retracted");
  const terms = marks.filter((m): m is Extract<Mark, { kind: "term" }> => m.kind === "term");
  const snips = marks.filter((m): m is Extract<Mark, { kind: "snippet" }> => m.kind === "snippet");
  const spoken = countWords(rawOf(marks));
  const wpm = run.seconds > 0 ? Math.round((spoken / run.seconds) * 60) : 0;

  return (
    <>
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <Eyebrow>What you said</Eyebrow>
          <span className="font-mono text-[11px] text-ink-3">{run.seconds.toFixed(1)}s · {spoken} words</span>
        </div>
        <div className="mt-3">
          <MarkText marks={marks} />
        </div>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-line-2 pt-3 text-[11.5px] text-ink-3">
          <span><span className="mark-strike">struck</span> removed</span>
          <span><span className="mark-term">underlined</span> spelled your way</span>
          <span className="text-ochre">⟶ snippet</span>
        </div>
      </Card>

      <Card className="p-6">
        <Eyebrow>What Flow changed</Eyebrow>
        <ul className="mt-3 space-y-2.5 text-[13.5px] leading-snug text-ink-2">
          {fillers.length > 0 && <li>Removed {fillers.length} filler {fillers.length === 1 ? "phrase" : "phrases"}: {fillers.map((x) => `"${x.text}"`).join(", ")}</li>}
          {retracted.map((r, i) => (
            <li key={i}>You changed your mind: dropped &ldquo;{r.text}&rdquo; and kept what came after.</li>
          ))}
          {terms.length > 0 && <li>Spelled {terms.map((t) => t.to).join(", ")} from your dictionary and numbers rules.</li>}
          {snips.map((s, i) => (
            <li key={i}>
              Said &ldquo;{s.text}&rdquo;, inserted your snippet.
            </li>
          ))}
          <li>Formatted for {appName}.</li>
          {run.slow && <li className="text-ochre">Speech vendor A was slow, so vendor B finished this one (demo setting).</li>}
        </ul>
        <div className="mt-5 border-t border-line-2 pt-4">
          <div className="mb-2 flex items-center justify-between text-[12.5px]">
            <span className="text-ink-2">{GROUP_LABEL[group]} style</span>
            <span className="text-ink-3">applies to every {GROUP_LABEL[group].toLowerCase()} app</span>
          </div>
          <Segmented<StyleTone> value={tone} onChange={setTone} options={TONES} />
        </div>
      </Card>

      <Card className="grid grid-cols-3 divide-x divide-line-2 p-5 text-center">
        <div>
          <div className="font-display text-[30px] leading-none">{wpm}</div>
          <div className="mt-1 text-[11.5px] text-ink-3">words a minute</div>
        </div>
        <div>
          <div className="font-display text-[30px] leading-none">{typingWpm ? (wpm / typingWpm).toFixed(1) : "-"}×</div>
          <div className="mt-1 text-[11.5px] text-ink-3">your typing speed</div>
        </div>
        <div>
          <div className="font-display text-[30px] leading-none">{run.words}</div>
          <div className="mt-1 text-[11.5px] text-ink-3">words inserted</div>
        </div>
      </Card>
      <p className="px-1 text-[12.5px] leading-relaxed text-ink-3">
        Try editing the text in the app. If you change a name, Flow offers to learn it, and the dictation stops counting as ready to send.
      </p>
    </>
  );
}

function CommandSide() {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <Eyebrow>Command Mode</Eyebrow>
        <Badge tone="ochre">Beta</Badge>
      </div>
      <p className="mt-3 text-[14px] leading-relaxed text-ink-2">
        Select text in any app, hold <Kbd>Fn</Kbd> <Kbd>Ctrl</Kbd>, and say what to do with it. The draft in Gmail is already selected.
      </p>
      <ul className="mt-4 space-y-2.5 text-[13.5px] text-ink-2">
        <li className="flex gap-2"><ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-vermilion" /> You see the change before anything is replaced.</li>
        <li className="flex gap-2"><ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-vermilion" /> Accept with Tab, reject with Esc, undo after.</li>
        <li className="flex gap-2"><ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-vermilion" /> It stays labelled beta until fewer than 1 in 5 commands is undone.</li>
      </ul>
      <p className="mt-4 text-[12px] text-ink-3">This prototype has prepared answers for the four suggested commands. Anything you type gets a simple rule-based edit.</p>
    </Card>
  );
}

function CaptureSide({ captured }: { captured: boolean }) {
  const f = useFlow();
  const note = f.notes[0];
  if (!captured || !note) {
    return (
      <Card className="p-6">
        <Eyebrow>Quick Capture</Eyebrow>
        <p className="mt-3 text-[14px] leading-relaxed text-ink-2">
          For the thought that arrives while you&apos;re reading, in a call, or away from a text box. Hold <Kbd>Fn</Kbd> <Kbd>Shift</Kbd> and talk. Flow files it in Notes, pulls out the to-dos, and can send them to Linear, Notion or Slack.
        </p>
      </Card>
    );
  }
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <Eyebrow>Saved to Notes</Eyebrow>
        <Badge tone="moss">{note.tag}</Badge>
      </div>
      <div className="mt-3 font-display text-[26px] leading-tight">{note.title}</div>
      <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{note.text}</p>
      {note.items.length > 0 && (
        <ul className="mt-4 space-y-2">
          {note.items.map((i) => (
            <li key={i.id}>
              <label className="flex items-start gap-2.5 text-[14px]">
                <input type="checkbox" checked={i.done} onChange={() => f.toggleItem(note.id, i.id)} className="mt-1 accent-[var(--color-ink)]" />
                <span className={cx(i.done && "text-ink-3 line-through")}>{i.text}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        {(["linear", "notion", "slack"] as const).map((d) => (
          <Button key={d} size="sm" variant={note.sentTo === d ? "ink" : "outline"} onClick={() => f.sendNote(note.id, d)}>
            {note.sentTo === d ? `Sent to ${TOOLS[d].name}` : `Send to ${TOOLS[d].name}`}
          </Button>
        ))}
      </div>
      {!note.sentTo && !f.connections.linear && !f.connections.notion && !f.connections.slack && (
        <p className="mt-2.5 text-[12.5px] text-ink-3">First send asks you to connect that tool once. Dictation itself never needs a connection.</p>
      )}
      <button className="mt-4 text-[13px] font-medium text-vermilion hover:underline" onClick={() => f.setNav("notes")}>
        Open Notes →
      </button>
    </Card>
  );
}
