"use client";

import React from "react";
import type { Mark } from "../lib/types";

/** Renders a transcript with proofreading marks: struck fillers and retractions, underlined terms, boxed snippets. */
export function MarkText({ marks }: { marks: Mark[] }) {
  return (
    <p className="text-[15px] leading-[1.9] text-ink">
      {marks.map((m, i) => {
        if (m.kind === "keep") return <span key={i}>{m.text} </span>;
        if (m.kind === "filler") return <span key={i} className="mark-strike">{m.text} </span>;
        if (m.kind === "retracted")
          return (
            <span key={i} className="mark-strike">
              {m.text}{" "}
            </span>
          );
        if (m.kind === "term")
          return (
            <span key={i}>
              <span className="mark-term">{m.text}</span>
              <sup className="ml-0.5 font-mono text-[10px] text-moss">{m.to}</sup>{" "}
            </span>
          );
        return (
          <span key={i} className="mx-0.5 rounded-md border border-ochre/50 bg-ochre-soft px-1.5 py-0.5 text-[13px] text-ochre">
            ⟶ {m.text}{" "}
          </span>
        );
      })}
    </p>
  );
}
