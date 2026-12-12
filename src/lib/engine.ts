import type { AppKind, DictionaryEntry, Mark, Snippet, StyleTone } from "./types";
import { STYLE_GROUP } from "./data";

/**
 * Rule-based cleanup for the live microphone path. The sample scenarios use hand-checked
 * output instead. The real product uses a language model (docs/system-architecture.md); this
 * is only enough to show the steps on your own voice.
 */

const FILLERS = ["um", "umm", "uh", "uhh", "er", "erm", "you know", "i mean", "basically", "like i said"];
const CORRECTIONS = ["actually no", "no wait", "no sorry", "sorry", "actually", "i mean", "scratch that"];

function startsWithPhrase(words: string[], i: number, phrase: string) {
  const p = phrase.split(" ");
  return p.every((w, k) => words[i + k] === w) ? p.length : 0;
}

export function markLive(raw: string, dictionary: DictionaryEntry[], snippets: Snippet[]): Mark[] {
  const words = raw.toLowerCase().replace(/[.,!?;:]/g, " ").split(/\s+/).filter(Boolean);
  const marks: Mark[] = [];
  let buffer: string[] = [];
  const flush = () => {
    if (buffer.length) marks.push({ kind: "keep", text: buffer.join(" ") });
    buffer = [];
  };

  let i = 0;
  outer: while (i < words.length) {
    for (const s of [...snippets].sort((a, b) => b.trigger.length - a.trigger.length)) {
      const n = startsWithPhrase(words, i, s.trigger.toLowerCase());
      if (n) {
        flush();
        marks.push({ kind: "snippet", text: s.trigger, snippet: s.text });
        i += n;
        continue outer;
      }
    }
    for (const c of CORRECTIONS) {
      const n = startsWithPhrase(words, i, c);
      if (n && (buffer.length || marks.length)) {
        // A repair usually restarts the phrase it replaces ("on monday, no wait, on tuesday").
        // Retract from the last earlier use of the repair's first word; with no such word, retract one word.
        const next = words[i + n];
        let from = -1;
        for (let k = buffer.length - 1; k >= Math.max(0, buffer.length - 8); k--) {
          if (buffer[k] === next) {
            from = k;
            break;
          }
        }
        const take = from >= 0 ? buffer.length - from : Math.min(1, buffer.length);
        const kept = buffer.slice(0, buffer.length - take);
        const gone = buffer.slice(buffer.length - take);
        buffer = kept;
        flush();
        if (gone.length) marks.push({ kind: "retracted", text: gone.join(" ") });
        marks.push({ kind: "filler", text: c });
        i += n;
        continue outer;
      }
    }
    for (const f of FILLERS) {
      const n = startsWithPhrase(words, i, f);
      if (n) {
        flush();
        marks.push({ kind: "filler", text: f });
        i += n;
        continue outer;
      }
    }
    for (const d of dictionary) {
      for (const alias of [d.soundsLike, d.term].filter(Boolean)) {
        const n = startsWithPhrase(words, i, alias.toLowerCase());
        if (n) {
          flush();
          marks.push({ kind: "term", text: words.slice(i, i + n).join(" "), to: d.term });
          i += n;
          continue outer;
        }
      }
    }
    buffer.push(words[i]);
    i += 1;
  }
  flush();
  return marks;
}

const PROPER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "january", "february", "march", "april", "june", "july", "august", "september", "october", "november", "december"];

function sentenceCase(s: string) {
  return s
    .replace(new RegExp(`\\b(${PROPER.join("|")})\\b`, "g"), (w) => w[0].toUpperCase() + w.slice(1))
    .replace(/\bi\b/g, "I")
    .replace(/\bi'(m|ll|d|ve)\b/g, "I'$1")
    .replace(/(^\s*|[.!?]\s+)([a-z])/g, (_m, a, b) => a + b.toUpperCase());
}

export function renderMarks(marks: Mark[], app: AppKind, tone: StyleTone, firstName: string): string {
  const parts: string[] = [];
  for (const m of marks) {
    if (m.kind === "keep") parts.push(m.text);
    if (m.kind === "term") parts.push(m.to);
    if (m.kind === "snippet") parts.push(`. ${m.snippet} `);
  }
  let text = parts.join(" ").replace(/\s+/g, " ").replace(/\s+\./g, ".").replace(/\.\s*\./g, ".").trim();
  text = text.replace(/^\.\s*/, "");
  if (!text) return "";
  const group = STYLE_GROUP[app];

  if (tone === "very_casual" && group === "chat") {
    return text.replace(/[.]$/, "");
  }
  text = sentenceCase(text);
  if (!/[.!?]$/.test(text)) text += ".";

  if (group === "email") {
    const greet = text.match(/^(Hi|Hey|Hello|Dear) ([A-Za-z]+)[,.]?\s*/);
    let body = text;
    let head = "";
    if (greet) {
      head = `${greet[1]} ${greet[2][0].toUpperCase()}${greet[2].slice(1)},\n\n`;
      body = sentenceCase(text.slice(greet[0].length));
    }
    if (app === "helpdesk") return head + body;
    const sign = tone === "formal" ? `\n\nBest regards,\n${firstName}` : tone === "casual" ? `\n\nBest,\n${firstName}` : `\n\n${firstName}`;
    return head + body + sign;
  }
  return text;
}

export function rawOf(marks: Mark[]): string {
  return marks.map((m) => m.text).join(" ");
}

export function countWords(s: string): number {
  return s.split(/\s+/).filter(Boolean).length;
}

/** If the user replaced one word with a name or identifier we do not know, suggest learning it. */
export function detectLearn(before: string, after: string, dictionary: DictionaryEntry[]): { from: string; to: string } | null {
  const clean = (s: string) => s.replace(/[,!?;:()"`]/g, " ").replace(/\.(\s|$)/g, " ").split(/\s+/).filter(Boolean);
  const a = clean(before);
  const b = clean(after);
  if (a.length !== b.length) return null;
  const known = new Set(dictionary.map((d) => d.term.toLowerCase()));
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i] && b[i].length >= 3 && !known.has(b[i].toLowerCase())) {
      return { from: a[i], to: b[i] };
    }
  }
  return null;
}

/** Simple edit for free-text commands the prototype has no prepared answer for. */
export function genericCommand(text: string): string {
  return text
    .replace(/\b(I just wanted to|I think|really|just|because I think it would be|regarding)\b\s*/gi, "")
    .replace(/\s+,/g, ",")
    .replace(/\s{2,}/g, " ")
    .trim();
}

