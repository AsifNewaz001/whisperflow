"use client";

import React, { useState } from "react";
import { useFlow } from "../context/WhisperFlowContext";
import { DEMO } from "../lib/data";
import { markLive, renderMarks } from "../lib/engine";
import { Card, Eyebrow } from "./ui";
import { MarkText } from "./MarkText";

/** Type a phrase as you would say it and see what Flow does with your current dictionary and snippets. */
export function PhraseTester({ example }: { example: string }) {
  const f = useFlow();
  const [text, setText] = useState(example);
  const marks = text.trim() ? markLive(text, f.dictionary, f.snippets) : [];
  const out = marks.length ? renderMarks(marks, "chat", "casual", DEMO.firstName) : "";
  return (
    <Card className="p-6">
      <Eyebrow>Test it</Eyebrow>
      <p className="mt-1.5 text-[13px] text-ink-3">Type a phrase the way you&apos;d say it. Works in any browser, no microphone needed.</p>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="mt-3 h-10 w-full rounded-xl border border-line bg-paper px-3.5 text-sm outline-none focus:border-ink"
      />
      {marks.length > 0 && (
        <div className="mt-4 space-y-3">
          <div className="rounded-xl border border-dashed border-line px-3.5 py-2">
            <MarkText marks={marks} />
          </div>
          <p className="whitespace-pre-wrap rounded-xl bg-paper-2 px-3.5 py-3 text-[14px] leading-relaxed">{out}</p>
        </div>
      )}
    </Card>
  );
}
