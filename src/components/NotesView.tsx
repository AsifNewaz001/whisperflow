"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import { useFlow } from "../context/WhisperFlowContext";
import { TOOLS } from "../lib/data";
import { Badge, Button, Card, cx, Kbd, PageHeader } from "./ui";

export function NotesView() {
  const f = useFlow();
  return (
    <div>
      <PageHeader
        title="Notes"
        lede={
          <>
            Everything you captured with <Kbd>Fn</Kbd> <Kbd>Shift</Kbd>, with the to-dos pulled out. Send any note to Linear, Notion or Slack in one click.
          </>
        }
        right={
          <Button variant="outline" onClick={() => f.setNav("home")}>
            Capture a note
          </Button>
        }
      />
      {f.notes.length === 0 ? (
        <Card className="p-12 text-center text-ink-3">No notes yet. Try Capture on the Try it page.</Card>
      ) : (
        <div className="columns-1 gap-4 md:columns-2 xl:columns-3">
          {f.notes.map((n, i) => (
            <Card key={n.id} className={cx("group mb-4 break-inside-avoid p-5 rise", i < 4 && `rise-${i + 1}`)}>
              <div className="flex items-center justify-between text-[11.5px] text-ink-3">
                <span>{n.at}</span>
                <div className="flex items-center gap-2">
                  <Badge tone={n.tag === "Follow-up" ? "accent" : n.tag === "Idea" ? "ochre" : n.tag === "To-do" ? "moss" : "plain"}>{n.tag}</Badge>
                  <button aria-label="Delete note" onClick={() => f.deleteNote(n.id)} className="opacity-0 transition group-hover:opacity-100 hover:text-vermilion">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="mt-2 font-display text-[24px] leading-tight">{n.title}</div>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{n.text}</p>
              {n.items.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {n.items.map((it) => (
                    <li key={it.id}>
                      <label className="flex items-start gap-2.5 text-[13.5px]">
                        <input type="checkbox" checked={it.done} onChange={() => f.toggleItem(n.id, it.id)} className="mt-1 accent-[var(--color-ink)]" />
                        <span className={cx(it.done && "text-ink-3 line-through")}>{it.text}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-line-2 pt-3.5">
                {(["linear", "notion", "slack"] as const).map((d) => (
                  <Button key={d} size="sm" variant={n.sentTo === d ? "ink" : "ghost"} onClick={() => f.sendNote(n.id, d)}>
                    {n.sentTo === d ? `In ${TOOLS[d].name}` : TOOLS[d].name}
                    {!f.connections[d] && n.sentTo !== d && <span className="ml-1 text-[10.5px] text-ink-3">connect</span>}
                  </Button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
