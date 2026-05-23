import { Link, useRouterState } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { useBrief } from "@/lib/brief-store";

const NAV = [
  { to: "/", code: "01", label: "Decode" },
  { to: "/priorities", code: "02", label: "Preparation Priorities" },
  { to: "/risks", code: "03", label: "Interview Risks" },
  { to: "/questions", code: "04", label: "Likely Questions" },
  { to: "/stories", code: "05", label: "Story Mapper" },
  { to: "/rehearsal", code: "06", label: "Rehearsal" },
  { to: "/study-plan", code: "07", label: "Study Plan" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { brief, clear } = useBrief();

  return (
    <div className="relative z-10 min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-[260px] shrink-0 border-r hairline bg-sidebar flex flex-col">
        <div className="px-5 pt-6 pb-5 border-b hairline">
          <Link to="/" className="block group">
            <div className="text-eyebrow mb-1">Intelligence System</div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-2xl tracking-tight text-foreground">
                The&nbsp;Decoder
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">v1.0</span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-2 py-4 space-y-px">
          {NAV.map((item) => {
            const active =
              item.to === "/" ? path === "/" : path.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`group flex items-center gap-3 px-3 py-2.5 text-sm transition-colors border-l-2 ${
                  active
                    ? "border-primary bg-sidebar-accent text-foreground"
                    : "border-transparent text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                }`}
              >
                <span className="font-mono text-[10px] text-muted-foreground w-5">
                  {item.code}
                </span>
                <span className="font-sans">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-4 pb-4 pt-3 border-t hairline">
          {brief ? (
            <div className="space-y-2">
              <div className="text-eyebrow">Active brief</div>
              <div className="font-serif text-sm leading-snug text-foreground line-clamp-2">
                {brief.meta.decoded_title}
              </div>
              <div className="font-mono text-[10px] text-muted-foreground">
                {brief.signals.length} signals · {brief.questions.length} Qs
              </div>
              <button
                onClick={clear}
                className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
              >
                ↻ Decode another
              </button>
            </div>
          ) : (
            <div className="text-eyebrow leading-relaxed">
              No active brief. Paste a JD to begin.
            </div>
          )}
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 flex flex-col">{children}</main>
    </div>
  );
}

/* Shared page primitives */

export function PageHeader({
  code,
  eyebrow,
  title,
  lede,
  right,
}: {
  code: string;
  eyebrow: string;
  title: string;
  lede?: string;
  right?: ReactNode;
}) {
  return (
    <header className="px-10 pt-10 pb-6 border-b hairline">
      <div className="flex items-start justify-between gap-6">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 mb-3">
            <span className="font-mono text-[10px] tracking-widest text-primary">
              §{code}
            </span>
            <span className="ascii-rule text-[10px]">{"——————"}</span>
            <span className="text-eyebrow">{eyebrow}</span>
          </div>
          <h1 className="text-display text-4xl md:text-5xl text-foreground">{title}</h1>
          {lede && (
            <p className="mt-4 font-serif text-lg text-muted-foreground leading-snug">
              {lede}
            </p>
          )}
        </div>
        {right}
      </div>
    </header>
  );
}

export function PageBody({ children }: { children: ReactNode }) {
  return <div className="px-10 py-8 max-w-6xl">{children}</div>;
}

export function ConfidenceBadge({
  level,
}: {
  level: "Strong" | "Moderate" | "Weak";
}) {
  const color =
    level === "Strong"
      ? "text-signal-strong border-signal-strong/40"
      : level === "Moderate"
        ? "text-signal-moderate border-signal-moderate/40"
        : "text-signal-weak border-signal-weak/40";
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 border ${color}`}
    >
      <span className="size-1 bg-current" />
      {level} signal
    </span>
  );
}

export function EvidenceQuote({ children }: { children: ReactNode }) {
  return <blockquote className="evidence-quote text-sm py-1">"{children}"</blockquote>;
}

export function MissingBriefNotice() {
  return (
    <div className="px-10 py-20">
      <div className="max-w-xl border hairline bg-surface p-8">
        <div className="text-eyebrow mb-3">No active brief</div>
        <h2 className="font-serif text-2xl text-foreground mb-3">
          Decode a job description first.
        </h2>
        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
          Every preparation module depends on a decoded brief. Paste a job
          description into the Decode console — the system will extract signals,
          infer the role architecture, and route preparation priorities here.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-primary hover:underline"
        >
          → Go to Decode
        </Link>
      </div>
    </div>
  );
}