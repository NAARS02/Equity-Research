import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  title,
  subtitle,
  actions,
}: {
  children: ReactNode;
  className?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className={`card p-5 animate-fade-in ${className}`}>
      {(title || subtitle || actions) && (
        <header className="flex items-start justify-between mb-4 gap-4">
          <div>
            {title && <h2 className="text-text text-base font-semibold tracking-tight">{title}</h2>}
            {subtitle && <p className="text-text-muted text-xs mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function Stat({
  label,
  value,
  sub,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: "default" | "positive" | "negative" | "accent";
}) {
  const toneClass =
    tone === "positive"
      ? "text-positive"
      : tone === "negative"
      ? "text-negative"
      : tone === "accent"
      ? "text-accent"
      : "text-text";
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-text-muted">{label}</div>
      <div className={`text-lg font-semibold tabular mt-1 ${toneClass}`}>{value}</div>
      {sub && <div className="text-[11px] text-text-muted mt-0.5 tabular">{sub}</div>}
    </div>
  );
}

export function AIPill({ children = "AI-assisted" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-medium text-accent bg-accent/10 border border-accent/30 px-2 py-0.5 rounded">
      <span className="w-1 h-1 rounded-full bg-accent" />
      {children}
    </span>
  );
}
