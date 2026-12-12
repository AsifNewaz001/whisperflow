"use client";

import React, { useState } from "react";
import { Check, Loader2, Lock, X } from "lucide-react";
import { useFlow } from "../context/WhisperFlowContext";
import { APPS, DEMO, TOOLS } from "../lib/data";
import type { ToolId } from "../lib/types";
import { Badge, Button, Card, cx, Eyebrow, Modal, PageHeader, Toggle } from "./ui";

const ORDER: ToolId[] = ["linear", "notion", "slack", "gcal"];

export function ConnectionsView() {
  const f = useFlow();
  const s = f.settings;
  const contextOn = (app: string) => s.contextAwareness && !s.contextOffApps.includes(app);
  const setContext = (app: string, on: boolean) =>
    f.updateSettings({ contextOffApps: on ? s.contextOffApps.filter((a) => a !== app) : [...s.contextOffApps, app] });

  return (
    <div>
      <PageHeader
        title="Connections"
        lede="Dictation needs no setup: it types into whatever app holds your cursor. Connect a tool only when you want captured notes sent there."
      />

      <Eyebrow className="rise rise-1">Send notes to</Eyebrow>
      <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {ORDER.map((id, i) => {
          const t = TOOLS[id];
          const c = f.connections[id];
          return (
            <Card key={id} className={cx("flex flex-col p-5 rise", `rise-${Math.min(i + 1, 4)}`)}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-display text-[26px] leading-none">{t.name}</div>
                  <div className="mt-1.5 font-mono text-[11.5px] text-ink-3">{t.site}</div>
                </div>
                {c ? <Badge tone="moss">Connected</Badge> : <Badge>Not connected</Badge>}
              </div>
              <p className="mt-3 flex-1 text-[13.5px] leading-relaxed text-ink-2">{t.purpose}</p>
              {c ? (
                <div className="mt-4 space-y-3">
                  <div className="rounded-xl bg-paper-2 px-3 py-2.5 text-[12.5px]">
                    <div className="font-medium">{c.workspace}</div>
                    <div className="text-ink-3">
                      {t.targetLabel} {c.target} · since {c.at}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => f.openConnect(id)}>Change</Button>
                    <Button size="sm" variant="ghost" className="text-vermilion" onClick={() => f.disconnect(id)}>Disconnect</Button>
                  </div>
                </div>
              ) : (
                <Button size="sm" className="mt-4 self-start" onClick={() => f.openConnect(id)}>
                  Connect {t.name}
                </Button>
              )}
            </Card>
          );
        })}
      </div>

      <div className="mt-10 flex items-end justify-between gap-6 rise rise-3">
        <div>
          <Eyebrow>Works everywhere, no setup</Eyebrow>
          <p className="mt-1.5 max-w-2xl text-[13.5px] text-ink-3">
            Flow types straight into apps that allow it and pastes into the rest, then puts your clipboard back. Turn context off for any app and Flow ignores what is on screen there; dictation still works.
          </p>
        </div>
        {!s.contextAwareness && (
          <Button size="sm" variant="outline" onClick={() => f.updateSettings({ contextAwareness: true })}>
            Turn context back on
          </Button>
        )}
      </div>
      <Card className="mt-3 overflow-hidden rise rise-4">
        <div className="grid grid-cols-1 divide-y divide-line-2 md:grid-cols-2 md:divide-y-0">
          {[APPS.slice(0, Math.ceil(APPS.length / 2)), APPS.slice(Math.ceil(APPS.length / 2))].map((col, ci) => (
            <div key={ci} className={cx("divide-y divide-line-2", ci === 1 && "md:border-l md:border-line-2")}>
              {col.map((a) => (
                <div key={a.name} className="flex items-center gap-3 px-5 py-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-paper-2 font-display text-[16px]">{a.name[0]}</div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-medium">{a.name}</div>
                    <div className="text-[12px] text-ink-3">
                      {a.kind} · {a.insert === "Direct" ? "types" : "pastes"}
                    </div>
                  </div>
                  <span className="hidden text-[11.5px] text-ink-3 xl:inline">{contextOn(a.name) ? "Reads context" : "Context off"}</span>
                  <Toggle label={`Context in ${a.name}`} disabled={!s.contextAwareness} on={contextOn(a.name)} onChange={(v) => setContext(a.name, v)} />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="border-t border-line-2 bg-paper-2/60 px-5 py-3 text-[12.5px] text-ink-3">
          Never on, whatever you set here: password fields and {s.sensitiveApps.join(", ")}.
        </div>
      </Card>
    </div>
  );
}

type Step = "about" | "provider" | "denied" | "linking" | "target";

/** Connect a tool: what it can do, the tool's own consent page (simulated), then where notes go. */
export function ConnectModal() {
  const f = useFlow();
  const flow = f.connectFlow;
  if (!flow) return null;
  return <ConnectSteps key={`${flow.tool}-${flow.noteId ?? ""}`} tool={flow.tool} sending={!!flow.noteId} />;
}

function ConnectSteps({ tool, sending }: { tool: ToolId; sending: boolean }) {
  const f = useFlow();
  const t = TOOLS[tool];
  const existing = f.connections[tool];
  const [step, setStep] = useState<Step>("about");
  const [workspace, setWorkspace] = useState(existing?.workspace ?? t.workspaces[0]);
  const [target, setTarget] = useState(existing?.target ?? t.targets[0]);
  const scope = tool === "gcal" ? "calendar.events.readonly" : tool === "slack" ? "chat:write" : "write";

  return (
    <Modal open onClose={f.closeConnect} width={step === "provider" ? 560 : 500}>
      {step === "about" && (
        <>
          <Eyebrow>{sending ? "One-time setup before sending" : "Connect"}</Eyebrow>
          <h2 className="mt-2 font-display text-[32px] leading-tight">{sending ? `Send to ${t.name}` : `Connect ${t.name}`}</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
            {t.purpose} {sending && "Connect once; after that, sending is one click."}
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-moss-soft/60 p-4">
              <div className="text-[12px] font-semibold uppercase tracking-[.12em] text-moss">WhisperFlow can</div>
              <ul className="mt-2 space-y-1.5 text-[13px]">
                {t.can.map((x) => (
                  <li key={x} className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" />{x}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-paper-2 p-4">
              <div className="text-[12px] font-semibold uppercase tracking-[.12em] text-ink-3">WhisperFlow can&apos;t</div>
              <ul className="mt-2 space-y-1.5 text-[13px]">
                {t.cannot.map((x) => (
                  <li key={x} className="flex gap-2"><X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-3" />{x}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-4 text-[12.5px] text-ink-3">You&apos;ll approve this on {t.site}, then come straight back. Disconnect any time in Connections.</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onClick={f.closeConnect}>Not now</Button>
            <Button onClick={() => setStep("provider")}>Continue to {t.site}</Button>
          </div>
        </>
      )}

      {step === "provider" && (
        <div className="-m-2">
          <div className="flex items-center gap-2 rounded-t-2xl border border-line bg-paper-2 px-3 py-2 font-mono text-[11.5px] text-ink-3">
            <Lock className="h-3 w-3" />
            <span className="truncate">
              https://{t.site}/oauth/authorize?client_id=whisperflow&amp;scope={scope}
            </span>
          </div>
          <div className="rounded-b-2xl border border-t-0 border-line p-6">
            <div className="text-[11px] uppercase tracking-[.14em] text-ink-3">{t.name} · simulated consent page</div>
            <h3 className="mt-2 text-[20px] font-semibold leading-snug">WhisperFlow wants access to your {t.name} {tool === "gcal" ? "calendar" : "workspace"}</h3>
            <p className="mt-1 text-[13px] text-ink-3">Signed in as {DEMO.email}</p>
            <label className="mt-5 block">
              <span className="mb-1.5 block text-[12.5px] font-medium text-ink-2">{tool === "gcal" ? "Account" : "Workspace"}</span>
              <select value={workspace} onChange={(e) => setWorkspace(e.target.value)} className="h-10 w-full rounded-xl border border-line bg-card px-3 text-sm">
                {t.workspaces.map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
            </label>
            <div className="mt-4 rounded-xl border border-line-2 p-3.5 text-[13px]">
              <div className="font-medium">This will allow WhisperFlow to:</div>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-ink-2">
                {t.can.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setStep("denied")}>Deny</Button>
              <Button
                onClick={() => {
                  setStep("linking");
                  setTimeout(() => setStep("target"), 900);
                }}
              >
                Allow
              </Button>
            </div>
          </div>
        </div>
      )}

      {step === "denied" && (
        <>
          <Eyebrow>Back in WhisperFlow</Eyebrow>
          <h2 className="mt-2 font-display text-[30px] leading-tight">{t.name} wasn&apos;t connected.</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
            You chose Deny, so nothing changed. {sending ? "Your note is safe in Notes; send it later or copy it." : "You can connect any time."}
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onClick={f.closeConnect}>Close</Button>
            <Button variant="outline" onClick={() => setStep("provider")}>Try again</Button>
          </div>
        </>
      )}

      {step === "linking" && (
        <div className="flex flex-col items-center py-10 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-ink-3" />
          <p className="mt-4 text-[14px] text-ink-2">Returning from {t.site}…</p>
        </div>
      )}

      {step === "target" && (
        <>
          <Eyebrow>Connected to {workspace}</Eyebrow>
          <h2 className="mt-2 font-display text-[30px] leading-tight">{tool === "gcal" ? "Which calendar?" : "Where should notes go?"}</h2>
          <div className="mt-5 space-y-2">
            {t.targets.map((x) => (
              <button
                key={x}
                onClick={() => setTarget(x)}
                className={cx("flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-[14px] transition", target === x ? "border-ink bg-paper-2" : "border-line hover:border-ink-3")}
              >
                <span>
                  <span className="text-ink-3">{t.targetLabel}</span> {x}
                </span>
                {target === x && <Check className="h-4 w-4" />}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[12.5px] text-ink-3">You can change this later in Connections.</p>
          <div className="mt-6 flex justify-end">
            <Button onClick={() => f.connect(tool, workspace, target)}>{sending ? "Finish and send the note" : "Finish"}</Button>
          </div>
        </>
      )}
    </Modal>
  );
}
