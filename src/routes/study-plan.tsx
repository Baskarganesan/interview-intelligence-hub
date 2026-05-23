import { createFileRoute } from "@tanstack/react-router";
import { useBrief } from "@/lib/brief-store";
import {
  PageBody,
  PageHeader,
  MissingBriefNotice,
} from "@/components/AppShell";
import type { StudyItem } from "@/lib/brief-types";

export const Route = createFileRoute("/study-plan")({
  head: () => ({
    meta: [
      { title: "Study Plan — The Decoder" },
      {
        name: "description",
        content: "Time-boxed 48-hour preparation runway, ranked P0 / P1 / P2 by interview impact.",
      },
    ],
  }),
  component: StudyPlanPage,
});

const BANDS = [
  {
    key: "p0" as const,
    label: "P0 · Critical",
    sub: "Must complete — highest interview leverage",
    color: "var(--risk-critical)",
  },
  {
    key: "p1" as const,
    label: "P1 · Important",
    sub: "Strong return on prep time",
    color: "var(--primary)",
  },
  {
    key: "p2" as const,
    label: "P2 · If time",
    sub: "Marginal but useful coverage",
    color: "var(--signal-weak)",
  },
];

function totalMin(items: StudyItem[]) {
  return items.reduce((a, b) => a + (b.minutes || 0), 0);
}

function StudyPlanPage() {
  const { brief } = useBrief();
  if (!brief) return <MissingBriefNotice />;

  const p0 = totalMin(brief.study_plan.p0);
  const p1 = totalMin(brief.study_plan.p1);
  const p2 = totalMin(brief.study_plan.p2);
  const total = p0 + p1 + p2;

  return (
    <>
      <PageHeader
        code="07"
        eyebrow="Study Runway"
        title="Your 48-hour preparation runway."
        lede="Compressed by interview impact. Start at P0. Move down only after P0 is closed."
        right={
          <div className="text-right space-y-1">
            <div className="text-eyebrow">Total runway</div>
            <div className="font-mono text-3xl text-primary">{total}m</div>
            <div className="font-mono text-[10px] text-muted-foreground">
              P0 {p0}m · P1 {p1}m · P2 {p2}m
            </div>
          </div>
        }
      />
      <PageBody>
        {/* Runway bar */}
        <div className="mb-10">
          <div className="text-eyebrow mb-2">Allocation</div>
          <div className="flex h-3 w-full overflow-hidden">
            {[
              { v: p0, c: "var(--risk-critical)" },
              { v: p1, c: "var(--primary)" },
              { v: p2, c: "var(--signal-weak)" },
            ].map((seg, i) => (
              <div
                key={i}
                style={{
                  width: `${total ? (seg.v / total) * 100 : 0}%`,
                  background: seg.c,
                }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-10">
          {BANDS.map((band) => {
            const items = brief.study_plan[band.key];
            const m = totalMin(items);
            return (
              <section key={band.key}>
                <div
                  className="flex items-end justify-between border-b hairline pb-3 mb-4"
                  style={{ borderColor: band.color }}
                >
                  <div>
                    <div
                      className="font-mono text-[10px] uppercase tracking-widest mb-1"
                      style={{ color: band.color }}
                    >
                      {band.label}
                    </div>
                    <h2 className="font-serif text-2xl text-foreground">{band.sub}</h2>
                  </div>
                  <div className="font-mono text-xl text-foreground">
                    {m}
                    <span className="text-[10px] text-muted-foreground">m</span>
                  </div>
                </div>

                <ol className="space-y-px">
                  {items.length === 0 && (
                    <li className="font-mono text-xs text-muted-foreground py-3">
                      — nothing assigned —
                    </li>
                  )}
                  {items.map((it, i) => (
                    <li
                      key={i}
                      className="grid grid-cols-[60px_1fr_160px_80px] gap-4 items-center border-t hairline py-4"
                    >
                      <div
                        className="font-mono text-[10px] uppercase tracking-widest"
                        style={{ color: band.color }}
                      >
                        {band.key.toUpperCase()}·{String(i + 1).padStart(2, "0")}
                      </div>
                      <div className="font-serif text-base text-foreground leading-snug">
                        {it.task}
                      </div>
                      <div className="text-xs text-muted-foreground leading-snug">
                        {it.leverage}
                      </div>
                      <div className="text-right font-mono text-sm text-foreground">
                        {it.minutes}
                        <span className="text-[10px] text-muted-foreground">m</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      </PageBody>
    </>
  );
}