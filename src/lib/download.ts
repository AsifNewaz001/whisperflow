import type { Invoice } from "./types";

/** Save a file the browser builds, with no server involved. */
export function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const money = (n: number) => (n < 0 ? `-$${Math.abs(n).toFixed(2)}` : `$${n.toFixed(2)}`);

/** A printable receipt for one invoice line. */
export function downloadReceipt(inv: Invoice, email: string) {
  const number = inv.id.replace(/^inv-/, "").toUpperCase();
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>WhisperFlow receipt ${number}</title>
<style>body{font:15px/1.5 -apple-system,Helvetica,Arial,sans-serif;color:#1c1a17;max-width:560px;margin:48px auto;padding:0 24px}
h1{font:400 34px Georgia,serif;margin:0 0 4px}.m{color:#6b655c}table{width:100%;border-collapse:collapse;margin:28px 0}
td{padding:10px 0;border-bottom:1px solid #e6e0d4}td:last-child{text-align:right;font-family:Menlo,monospace}
.t td{font-weight:600;border-bottom:0}.note{margin-top:28px;padding:12px 14px;background:#f4efe4;border-radius:10px;font-size:13px}</style></head>
<body><h1>WhisperFlow</h1><div class="m">Receipt ${number} &middot; ${inv.date}</div>
<p class="m">Billed to ${email}${inv.card ? ` &middot; card ending ${inv.card}` : ""}</p>
<table><tr><td>${inv.description}</td><td>${money(inv.amount)}</td></tr>
<tr class="t"><td>${inv.status === "Credit" ? "Credit applied" : inv.status === "Trial" ? "Due" : "Paid"}</td><td>${money(inv.amount)}</td></tr></table>
<div class="note">Test mode receipt from the WhisperFlow prototype. No money moved.</div></body></html>`;
  downloadFile(`whisperflow-receipt-${number}.html`, html, "text/html");
}
