import { createFileRoute } from "@tanstack/react-router";
import { useBrief } from "@/lib/brief-store";
import {
  PageBody,
  PageHeader,
  MissingBriefNotice,
  EvidenceQuote,
} from "@/components/AppShell";

export const Route = createFileRoute("/risks")({
  head: () => ({
    meta: [
      { title: "Interview Risks — The Decoder" },
      {
        name: "description",
        content: "Where the candidate is most likely to get exposed in interview.",
      },
    ],
  }),
  component: RisksPage,
});

const SEVERITY_BAND = {
  Critical: { color: "var(--risk-critical)", weight: 100, code: "SEV-1" },
  High: { color: "var(--primary)", weight: 65, code: "SEV-2" },
  Medium: { color: "var(--signal-weak)", weight: 35, code: "SEV-3" },
} as const;

function RisksPage() {
  const { brief } = useBrief();
  if (!brief) return <MissingBriefNotice />;
  const signalsById = Object.fromEntries(brief.signals.map((s) => [s.id, s]));

  return (
    <>
      <PageHeader
        code="03"
        eyebrow="Interview Pressure Map"
        title="Where you are most likely to get exposed."
        lede="Each risk maps to specific JD evidence and a likely pushback the interviewer will use to test you under pressure."
      />
      <PageBody>
        <div className="space-y-6">
          {brief.risks.map((r) => {
            const band = SEVERITY_BAND[r.severity];
            return (
              <article key={r.id} className="border hairline bg-surface">
                <div
                  className="px-5 py-3 border-b hairline flex items-center justify-between"
                  style={{ borderLeft: `3px solid ${band.color}` }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="font-mono text-[10px] uppercase tracking-widest"
                      style={{ color: band.color }}
                    >
                      {band.code} · {r.severity}
                    </span>
                    <span className="ascii-rule text-[10px]">·</span>
                    <span className="font-serif text-xl text-foreground leading-tight">
                      {r.label}
                    </span>
                  </div>
                  {/* Pressure meter */}
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className="h-3 w-1.5"
                        style={{
                          background:
                            (i + 1) * 20 <= band.weight
                              ? band.color
                              : "var(--rule)",
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-0">
                  <div className="p-5 border-r hairline">
                    <div className="text-eyebrow mb-2">Why this exposes you</div>
                    <p className="text-sm leading-relaxed text-foreground/85 mb-4">
                      {r.why}
                    </p>

                    <div className="text-eyebrow mb-2">Likely pushback</div>
                    <ul className="space-y-2">
                      {r.likely_pushback.map((p, i) => (
                        <li
                          key={i}
                          className="font-serif italic text-sm text-foreground border-l-2 pl-3 leading-snug"
                          style={{ borderColor: band.color }}
                        >
                          "{p}"
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-5">
                    <div className="text-eyebrow mb-2">Mitigation</div>
                    <ul className="space-y-1.5 mb-4">
                      {r.mitigation.map((m, i) => (
                        <li key={i} className="flex gap-3 text-sm text-foreground">
                          <span className="font-mono text-[10px] text-primary pt-1">▸</span>
                          <span className="leading-snug">{m}</span>
                        </li>
                      ))}
                    </ul>

                    {r.evidence_refs?.length ? (
                      <div className="border-t hairline pt-3">
                        <div className="text-eyebrow mb-2">Evidence</div>
                        <div className="space-y-2">
                          {r.evidence_refs
                            .map((id) => signalsById[id])
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((s) =>
                              s.evidence[0] ? (
                                <EvidenceQuote key={s.id}>{s.evidence[0]}</EvidenceQuote>
                              ) : null,
                            )}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </PageBody>
    </>
  );
}