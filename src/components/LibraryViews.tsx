"use client";

import React, { useState } from "react";
import { Plus, Sparkles, Trash2, Users } from "lucide-react";
import { useFlow } from "../context/WhisperFlowContext";
import type { StyleGroup, StyleTone } from "../lib/types";
import { Badge, Button, Card, cx, Eyebrow, Field, PageHeader, Segmented } from "./ui";
import { PhraseTester } from "./PhraseTester";

export function DictionaryView() {
  const f = useFlow();
  const [term, setTerm] = useState("");
  const [sounds, setSounds] = useState("");
  const [scope, setScope] = useState<"personal" | "team">("personal");
  const [filter, setFilter] = useState<"all" | "personal" | "team" | "learned">("all");
  const rows = f.dictionary.filter((d) => (filter === "all" ? true : filter === "learned" ? d.learned : d.scope === filter));

  return (
    <div>
      <PageHeader
        title="Dictionary"
        lede="Names, products, people and code words that Flow should spell your way. Flow adds words on its own when you correct it, so you rarely need this page."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="overflow-hidden rise rise-1">
          <div className="flex items-center justify-between border-b border-line-2 px-6 py-4">
            <Segmented
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: `All ${f.dictionary.length}` },
                { value: "personal", label: "Mine" },
                { value: "team", label: "Team" },
                { value: "learned", label: "Learned" },
              ]}
            />
          </div>
          <ul className="divide-y divide-line-2">
            {rows.map((d) => (
              <li key={d.id} className="group flex items-center gap-4 px-6 py-3.5">
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-medium">{d.term}</div>
                  {d.soundsLike && <div className="text-[12.5px] text-ink-3">heard as &ldquo;{d.soundsLike}&rdquo;</div>}
                </div>
                {d.learned && (
                  <Badge tone="moss">
                    <Sparkles className="h-3 w-3" /> Learned
                  </Badge>
                )}
                {d.scope === "team" && (
                  <Badge>
                    <Users className="h-3 w-3" /> Team
                  </Badge>
                )}
                <span className="w-16 text-right font-mono text-[11.5px] text-ink-3">{d.uses} uses</span>
                <button aria-label={`Remove ${d.term}`} onClick={() => f.removeWord(d.id)} className="rounded-lg p-1.5 text-ink-3 opacity-0 transition group-hover:opacity-100 hover:bg-paper-2 hover:text-vermilion">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
            {rows.length === 0 && <li className="px-6 py-10 text-center text-[14px] text-ink-3">Nothing here yet.</li>}
          </ul>
        </Card>
        <div className="h-fit space-y-6 rise rise-2">
        <Card className="p-6">
          <Eyebrow>Add a word</Eyebrow>
          <form
            className="mt-4 space-y-3.5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!term.trim()) return;
              f.addWord({ term: term.trim(), soundsLike: sounds.trim(), scope: scope === "team" && f.plan !== "team" ? "personal" : scope });
              f.toast({ title: `Added "${term.trim()}"`, detail: "Used from your next dictation." });
              setTerm("");
              setSounds("");
            }}
          >
            <Field label="Spelled" placeholder="Northwind" value={term} onChange={(e) => setTerm(e.target.value)} />
            <Field label="Sounds like (optional)" placeholder="north wind" value={sounds} onChange={(e) => setSounds(e.target.value)} />
            <div>
              <div className="mb-1.5 text-[12.5px] font-medium text-ink-2">Who uses it</div>
              <Segmented value={scope} onChange={setScope} options={[{ value: "personal", label: "Just me" }, { value: "team", label: "My team" }]} />
              {scope === "team" && f.plan !== "team" && <p className="mt-2 text-[12px] text-ink-3">Shared words need the Team plan. This one will be saved as yours.</p>}
            </div>
            <Button type="submit" className="w-full" disabled={!term.trim()}>
              <Plus className="h-4 w-4" /> Add word
            </Button>
          </form>
        </Card>
        <PhraseTester example="um call with north wind about the single sign on question" />
        </div>
      </div>
    </div>
  );
}

export function SnippetsView() {
  const f = useFlow();
  const [trigger, setTrigger] = useState("");
  const [text, setText] = useState("");
  const tooShort = trigger.trim().split(/\s+/).filter(Boolean).length < 2;

  return (
    <div>
      <PageHeader
        title="Snippets"
        lede="Say a short phrase and Flow inserts the full text. Good for calendar links, pricing, refund policies and anything you write every day."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-4 sm:grid-cols-2 rise rise-1">
          {f.snippets.map((s) => (
            <Card key={s.id} className="group flex flex-col p-5">
              <div className="flex items-center justify-between">
                <span className="font-display text-[22px] leading-tight">&ldquo;{s.trigger}&rdquo;</span>
                <button aria-label={`Remove ${s.trigger}`} onClick={() => f.removeSnippet(s.id)} className="rounded-lg p-1.5 text-ink-3 opacity-0 group-hover:opacity-100 hover:text-vermilion">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-ink-2">{s.text}</p>
              <div className="mt-4 flex items-center gap-2 text-[11.5px] text-ink-3">
                {s.scope === "team" ? <Badge>Team</Badge> : <Badge tone="plain">Mine</Badge>}
                <span className="font-mono">{s.uses} uses</span>
              </div>
            </Card>
          ))}
        </div>
        <div className="h-fit space-y-6 rise rise-2">
        <Card className="p-6">
          <Eyebrow>New snippet</Eyebrow>
          <form
            className="mt-4 space-y-3.5"
            onSubmit={(e) => {
              e.preventDefault();
              if (tooShort || !text.trim()) return;
              f.addSnippet({ trigger: trigger.trim().toLowerCase(), text: text.trim(), scope: "personal" });
              f.toast({ title: `Say "${trigger.trim()}" to use it`, detail: "Try it on the Try it page with your microphone." });
              setTrigger("");
              setText("");
            }}
          >
            <Field label="When I say" placeholder="pricing summary" value={trigger} onChange={(e) => setTrigger(e.target.value)} />
            {trigger && tooShort && <p className="-mt-2 text-[12px] text-ink-3">Use at least two words so it doesn&apos;t fire by accident.</p>}
            <label className="block">
              <span className="mb-1.5 block text-[12.5px] font-medium text-ink-2">Insert</span>
              <textarea
                rows={5}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Pro is $15 a month, or $12 a month billed yearly..."
                className="w-full resize-none rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm outline-none focus:border-ink"
              />
            </label>
            <Button type="submit" className="w-full" disabled={tooShort || !text.trim()}>
              <Plus className="h-4 w-4" /> Save snippet
            </Button>
          </form>
        </Card>
        <PhraseTester example="thanks for waiting uh refund timing" />
        </div>
      </div>
    </div>
  );
}

const EXAMPLES: Record<StyleGroup, { where: string; said: string; out: Record<StyleTone, string> }> = {
  chat: {
    where: "Slack, Teams, Discord",
    said: "hey um the deploy is done everything looks fine",
    out: { formal: "Hi all, the deploy is done and everything looks fine.", casual: "Hey, the deploy is done. Everything looks fine.", very_casual: "hey, deploy's done, everything looks fine" },
  },
  email: {
    where: "Gmail, Outlook, Superhuman, Zendesk, Intercom",
    said: "hi tom thanks for the intro i'd love to chat next week",
    out: {
      formal: "Hi Tom,\n\nThank you for the introduction. I would love to talk next week.\n\nBest regards,\nAsif",
      casual: "Hi Tom,\n\nThanks for the intro. I'd love to chat next week.\n\nBest,\nAsif",
      very_casual: "Hey Tom, thanks for the intro! Would love to chat next week.\n\nAsif",
    },
  },
  work: {
    where: "Cursor, Linear, Notion, Salesforce, everything else",
    said: "rename the hook to use session and update the three call sites",
    out: { formal: "Rename the hook to `useSession` and update the three call sites.", casual: "Rename the hook to `useSession` and update the three call sites.", very_casual: "rename the hook to `useSession` and update the 3 call sites" },
  },
};

export function StyleView() {
  const f = useFlow();
  return (
    <div>
      <PageHeader title="Style" lede="How formal you sound depends on where you write. Set it once for each kind of app; Flow keeps your words and changes only the punctuation, casing and greetings." />
      <div className="space-y-4">
        {(Object.keys(EXAMPLES) as StyleGroup[]).map((g, i) => {
          const ex = EXAMPLES[g];
          const tone = f.settings.styles[g];
          return (
            <Card key={g} className={cx("grid gap-6 p-6 md:grid-cols-[240px_1fr] rise", `rise-${i + 1}`)}>
              <div>
                <div className="font-display text-[28px] capitalize leading-none">{g}</div>
                <div className="mt-2 text-[13px] text-ink-3">{ex.where}</div>
                <div className="mt-4">
                  <Segmented<StyleTone>
                    value={tone}
                    onChange={(t) => f.updateSettings({ styles: { ...f.settings.styles, [g]: t } })}
                    options={[
                      { value: "formal", label: "Formal" },
                      { value: "casual", label: "Casual" },
                      { value: "very_casual", label: "Very casual" },
                    ]}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Eyebrow>You say</Eyebrow>
                  <p className="mt-2 text-[14px] italic leading-relaxed text-ink-3">&ldquo;{ex.said}&rdquo;</p>
                </div>
                <div>
                  <Eyebrow>Flow writes</Eyebrow>
                  <p className="mt-2 whitespace-pre-wrap rounded-xl bg-paper-2 p-3.5 text-[14px] leading-relaxed">{ex.out[tone]}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
