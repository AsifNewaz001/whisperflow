"use client";

import React, { useMemo, useRef, useState } from "react";
import { Copy, Download, Lock, Pause, Play, Search, Trash2 } from "lucide-react";
import { useFlow } from "../context/WhisperFlowContext";
import type { HistoryItem } from "../lib/types";
import { Badge, Button, Card, cx, Eyebrow, PageHeader, Segmented, Stat } from "./ui";

export function HistoryView() {
  const f = useFlow();
  const [q, setQ] = useState("");
  const [app, setApp] = useState("All");
  const [openId, setOpenId] = useState<string | null>(f.history[0]?.id ?? null);
  const apps = ["All", ...Array.from(new Set(f.history.map((h) => h.appName)))];
  const rows = f.history.filter((h) => (app === "All" || h.appName === app) && (h.text + h.raw).toLowerCase().includes(q.toLowerCase()));
  const open = f.history.find((h) => h.id === openId) ?? null;

  const stats = useMemo(() => {
    const words = f.history.reduce((s, h) => s + h.words, 0);
    const secs = f.history.reduce((s, h) => s + h.seconds, 0);
    const dictations = f.history.filter((h) => h.mode === "dictate");
    const clean = dictations.filter((h) => !h.edited).length;
    const typing = f.onboarding.typingWpm || 45;
    const saved = Math.max(0, words / typing - secs / 60);
    return { words, ready: dictations.length ? Math.round((clean / dictations.length) * 100) : 0, saved: Math.round(saved), wpm: secs ? Math.round(words / (secs / 60)) : 0 };
  }, [f.history, f.onboarding.typingWpm]);

  const exportMd = () => {
    const md = f.history.map((h) => `## ${h.at} · ${h.appName}\n\n${h.text}\n`).join("\n");
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "whisperflow-history.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        title="History"
        lede={f.settings.cloudHistory ? "Kept on this Mac and synced to your account." : "Kept on this Mac only. Turn on cloud history in Settings to see it on other devices."}
        right={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={exportMd}>
              <Download className="h-3.5 w-3.5" /> Export
            </Button>
            <Button variant="ghost" size="sm" onClick={f.clearHistory}>
              Delete all
            </Button>
          </div>
        }
      />

      <Card className="mb-6 grid grid-cols-2 gap-6 p-6 md:grid-cols-4 rise rise-1">
        <Stat label="Ready to send" value={`${stats.ready}%`} note="of dictations sent with no edits" />
        <Stat label="Words dictated" value={stats.words.toLocaleString()} note="this week" />
        <Stat label="Time saved" value={`${stats.saved} min`} note={`against ${f.onboarding.typingWpm} wpm typing`} />
        <Stat label="Speaking speed" value={stats.wpm} note="words a minute" />
      </Card>

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <Card className="overflow-hidden rise rise-2">
          <div className="space-y-3 border-b border-line-2 p-4">
            <div className="flex h-10 items-center gap-2 rounded-xl border border-line bg-paper px-3">
              <Search className="h-4 w-4 text-ink-3" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search what you said" className="flex-1 bg-transparent text-sm outline-none" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {apps.map((a) => (
                <button key={a} onClick={() => setApp(a)} className={cx("rounded-full px-3 py-1 text-[12px]", a === app ? "bg-ink text-paper" : "bg-paper-2 text-ink-2 hover:bg-paper-3")}>
                  {a}
                </button>
              ))}
            </div>
          </div>
          <ul className="max-h-[540px] divide-y divide-line-2 overflow-y-auto scroll-thin">
            {rows.map((h) => (
              <li key={h.id}>
                <button onClick={() => setOpenId(h.id)} className={cx("w-full px-5 py-3.5 text-left transition-colors", h.id === openId ? "bg-paper-2" : "hover:bg-paper-2/60")}>
                  <div className="flex items-center gap-2 text-[11.5px] text-ink-3">
                    <span className="font-medium text-ink-2">{h.appName}</span>
                    <span>{h.at}</span>
                    {h.mode !== "dictate" && <Badge>{h.mode === "command" ? "Command" : "Capture"}</Badge>}
                    {h.edited && <span className="ml-auto">edited</span>}
                    {h.private && <Lock className="ml-auto h-3 w-3" />}
                  </div>
                  <div className="mt-1 line-clamp-2 text-[14px] leading-snug">{h.text}</div>
                </button>
              </li>
            ))}
            {rows.length === 0 && <li className="px-5 py-10 text-center text-[13px] text-ink-3">No matches.</li>}
          </ul>
        </Card>
        {open ? <Detail item={open} /> : <Card className="p-10 text-center text-ink-3">Pick a dictation.</Card>}
      </div>
    </div>
  );
}

function Detail({ item }: { item: HistoryItem }) {
  const f = useFlow();
  const [mode, setMode] = useState<"final" | "said">("final");
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  return (
    <Card className="p-7 rise rise-3">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-display text-[28px] leading-tight">{item.appName}</div>
          <div className="text-[12.5px] text-ink-3">
            {item.at} · {item.words} words · {item.seconds}s{item.graceApplied ? " · finished past the weekly limit" : ""}
          </div>
        </div>
        <Segmented value={mode} onChange={setMode} options={[{ value: "final", label: "What was sent" }, { value: "said", label: "What you said" }]} />
      </div>
      {item.private && mode === "said" ? (
        <div className="mt-6 flex items-center gap-3 rounded-2xl bg-paper-2 p-5 text-[14px] text-ink-2">
          <Lock className="h-4 w-4 shrink-0" /> No-retention mode was on, so the recording and the raw transcript were discarded. Only the text that went into {item.appName} is kept, on this Mac. Nothing was stored on our servers.
        </div>
      ) : (
        <p className={cx("mt-6 whitespace-pre-wrap rounded-2xl p-5 text-[15px] leading-relaxed", mode === "final" ? "bg-paper-2" : "border border-dashed border-line italic text-ink-2")}>
          {mode === "final" ? item.text : item.raw}
        </p>
      )}
      {item.private && mode === "final" && (
        <p className="mt-3 flex items-center gap-2 text-[12.5px] text-ink-3">
          <Lock className="h-3.5 w-3.5" /> Kept on this Mac only. Nothing from this dictation is on our servers.
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {item.audioUrl && (
          <>
            <audio ref={audio} src={item.audioUrl} onEnded={() => setPlaying(false)} />
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (!audio.current) return;
                if (playing) {
                  audio.current.pause();
                  setPlaying(false);
                } else {
                  void audio.current.play();
                  setPlaying(true);
                }
              }}
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} {playing ? "Pause" : "Play recording"}
            </Button>
          </>
        )}
        {(
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void navigator.clipboard?.writeText(item.text);
              f.toast({ title: "Copied" });
            }}
          >
            <Copy className="h-3.5 w-3.5" /> Copy
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={() => f.deleteHistory(item.id)}>
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </Button>
      </div>
      {!item.audioUrl && !item.private && (
        <div className="mt-6 border-t border-line-2 pt-4">
          <Eyebrow>Recording</Eyebrow>
          <p className="mt-1.5 text-[13px] text-ink-3">Audio is discarded after transcription unless cloud storage is on. Samples keep theirs so you can replay them.</p>
        </div>
      )}
    </Card>
  );
}
