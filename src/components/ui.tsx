"use client";

import React from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "ink" | "accent" | "outline" | "ghost" | "soft";
  size?: "sm" | "md" | "lg";
};

export function Button({ variant = "ink", size = "md", className, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none active:scale-[.98] whitespace-nowrap",
        size === "sm" && "h-8 px-3.5 text-[13px]",
        size === "md" && "h-10 px-5 text-sm",
        size === "lg" && "h-12 px-7 text-[15px]",
        variant === "ink" && "bg-ink text-paper hover:bg-ink-2",
        variant === "accent" && "bg-vermilion text-white hover:brightness-110",
        variant === "outline" && "border border-line bg-card text-ink hover:border-ink-3",
        variant === "ghost" && "text-ink-2 hover:bg-paper-2 hover:text-ink",
        variant === "soft" && "bg-paper-2 text-ink hover:bg-paper-3",
        className
      )}
    />
  );
}

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={cx("rounded-2xl border border-line-2 bg-card shadow-[0_1px_0_rgba(28,26,23,.04)]", className)}>
      {children}
    </div>
  );
}

export function PageHeader({ title, lede, right }: { title: React.ReactNode; lede?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-6 pb-7 rise">
      <div className="max-w-2xl">
        <h1 className="font-display text-[44px] leading-[1.02] text-ink">{title}</h1>
        {lede && <p className="mt-2.5 text-[15px] leading-relaxed text-ink-2">{lede}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("text-[11px] font-semibold uppercase tracking-[.14em] text-ink-3", className)}>{children}</div>;
}

export function Badge({ tone = "plain", children, className }: { tone?: "plain" | "accent" | "moss" | "ochre" | "ink"; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium",
        tone === "plain" && "bg-paper-2 text-ink-2",
        tone === "accent" && "bg-vermilion-soft text-vermilion",
        tone === "moss" && "bg-moss-soft text-moss",
        tone === "ochre" && "bg-ochre-soft text-ochre",
        tone === "ink" && "bg-ink text-paper",
        className
      )}
    >
      {children}
    </span>
  );
}

export function Kbd({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <kbd
      className={cx(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 font-mono text-[11px] font-medium",
        dark ? "border border-white/15 bg-white/10 text-white/80" : "border border-line bg-card text-ink-2 shadow-[0_1px_0_var(--color-line)]"
      )}
    >
      {children}
    </kbd>
  );
}

export function Toggle({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={cx("relative h-6 w-10 shrink-0 rounded-full transition-colors disabled:opacity-40", on ? "bg-ink" : "bg-paper-3")}
    >
      <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-card shadow transition-all", on ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}

export function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  const { label, className, ...rest } = props;
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-[12.5px] font-medium text-ink-2">{label}</span>}
      <input
        {...rest}
        className={cx(
          "h-10 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-ink placeholder:text-ink-3 outline-none transition focus:border-ink",
          className
        )}
      />
    </label>
  );
}

export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: React.ReactNode }[]; className?: string }) {
  return (
    <div className={cx("inline-flex rounded-full border border-line bg-paper-2 p-0.5", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx(
            "h-8 rounded-full px-3.5 text-[13px] font-medium transition-all",
            value === o.value ? "bg-card text-ink shadow-[0_1px_2px_rgba(28,26,23,.12)]" : "text-ink-3 hover:text-ink"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, children, width = 520 }: { open: boolean; onClose: () => void; children: React.ReactNode; width?: number }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <button aria-label="Close" className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]" onClick={onClose} />
      <div className="rise relative max-h-[90vh] w-full overflow-y-auto rounded-3xl border border-line bg-card p-8 shadow-2xl scroll-thin" style={{ maxWidth: width }}>
        {children}
      </div>
    </div>
  );
}

export function Meter({ value, max, tone = "ink" }: { value: number; max: number; tone?: "ink" | "accent" | "ochre" }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-3">
      <div
        className={cx("h-full rounded-full transition-all duration-700", tone === "ink" && "bg-ink", tone === "accent" && "bg-vermilion", tone === "ochre" && "bg-ochre")}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** Five-bar level meter. `levels` are 0..1. */
export function Bars({ levels, className, color = "currentColor" }: { levels: number[]; className?: string; color?: string }) {
  return (
    <span className={cx("inline-flex h-4 items-center gap-[3px]", className)}>
      {levels.map((l, i) => (
        <span key={i} className="w-[3px] rounded-full transition-[height] duration-75" style={{ height: `${Math.max(18, l * 100)}%`, background: color }} />
      ))}
    </span>
  );
}

export function Stat({ label, value, note }: { label: string; value: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div>
      <Eyebrow>{label}</Eyebrow>
      <div className="mt-1.5 font-display text-[34px] leading-none text-ink">{value}</div>
      {note && <div className="mt-1.5 text-[12.5px] text-ink-3">{note}</div>}
    </div>
  );
}

export function Logo({ size = 26, inverted }: { size?: number; inverted?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill={inverted ? "var(--color-paper)" : "var(--color-ink)"} />
      <path d="M8 16h1.5M11.5 12v8M15 9v14M18.5 12.5v7M22 14.5v3" stroke={inverted ? "var(--color-ink)" : "var(--color-paper)"} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="25" cy="16" r="1.6" fill="var(--color-vermilion)" />
    </svg>
  );
}
