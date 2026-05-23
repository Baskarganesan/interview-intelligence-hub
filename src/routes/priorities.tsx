import { createFileRoute } from "@tanstack/react-router";
import { useBrief } from "@/lib/brief-store";
import {
  PageBody,
  PageHeader,
  MissingBriefNotice,
  ConfidenceBadge,
  EvidenceQuote,
} from "@/components/AppShell";

export const Route = createFileRoute("/priorities")({
  head: () => ({
    meta: [
      { title: "Preparation Priorities — The Decoder" },
      {
        name: "description",
        content:
          "Highest-leverage preparation actions ranked by interview impact, grounded in JD evidence.",
      },
    ],
  }),
  component: PrioritiesPage,
});

function PrioritiesPage() {
  const { brief } = useBrief();
  if (!brief) return <MissingBriefNotice />;

  const signalsById = Object.fromEntries(brief.signals.map((s) => [s.id, s]));
  const totalMin = brief.priorities.reduce((a, b) => a + (b.time_minutes || 0), 0);

  return (
    <>
      <PageHeader
        code="02"
        eyebrow="Preparation Command Center"
        title="Where preparation effort actually moves the interview."
        lede="Ranked by leverage on interview outcome — not by JD ordering. Time estimates are tactical, not aspirational."
        right={
          <div className="text-right">
            <div className="text-eyebrow mb-1">Total prep runway</div>
            <div className="font-mono text-3xl text-primary">{totalMin}m</div>
            <div className="font-mono text-[10px] text-muted-foreground">
              {brief.priorities.length} priorities
            </div>
          </div>
        }
      />
      <PageBody>
        <ol className="space-y-5">
          {brief.priorities
            .slice()
            .sort((a, b) => a.rank - b.rank)
            .map((p) => (
              <li
                key={p.id}
                className="grid grid-cols-[80px_1fr] gap-6 border hairline bg-surface"
              >
                {/* Rank column */}
                <div className="border-r hairline p-5 bg-surface-elevated flex flex-col items-center justify-between text-center">
                  <div>
                    <div className="text-eyebrow mb-1">P{p.rank}</div>
                    <div className="font-serif text-4xl text-primary">{p.leverage_score}</div>
                    <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground mt-1">
                      leverage
                    </div>
                  </div>
                  <div className="font-mono text-[10px] text-muted-foreground mt-4">
                    {p.time_minutes}m
                  </div>
                </div>

                {/* Body */}
                <div className="p-5">
                  <h3 className="font-serif text-2xl text-foreground leading-tight mb-2">
                    {p.label}
                  </h3>
                  <p className="text-sm text-foreground/85 leading-relaxed mb-4">
                    {p.rationale}
                  </p>

                  {p.prep_actions?.length ? (
                    <div className="mb-4">
                      <div className="text-eyebrow mb-2">Tactical actions</div>
                      <ul className="space-y-1.5">
                        {p.prep_actions.map((a, i) => (
                          <li key={i} className="flex gap-3 text-sm text-foreground">
                            <span className="font-mono text-[10px] text-primary pt-1">▸</span>
                            <span className="leading-snug">{a}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {p.evidence_refs?.length ? (
                    <div className="border-t hairline pt-3 mt-3">
                      <div className="text-eyebrow mb-2">Grounded in</div>
                      <div className="space-y-2">
                        {p.evidence_refs
                          .map((id) => signalsById[id])
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((s) => (
                            <div key={s.id} className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] text-muted-foreground">
                                  {s.id}
                                </span>
                                <ConfidenceBadge level={s.confidence} />
                              </div>
                              {s.evidence[0] && <EvidenceQuote>{s.evidence[0]}</EvidenceQuote>}
                            </div>
                          ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
        </ol>

        {/* Signals appendix */}
        <section className="mt-14">
          <div className="flex items-end justify-between border-b hairline pb-3 mb-6">
            <div>
              <div className="text-eyebrow mb-1">Appendix</div>
              <h2 className="font-serif text-2xl text-foreground">Signal inventory</h2>
            </div>
            <span className="font-mono text-[10px] text-muted-foreground">
              {brief.signals.length} signals extracted
            </span>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {brief.signals.map((s) => (
              <article key={s.id} className="border hairline p-4 bg-surface">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {s.id} · {s.category}
                    {s.repetitions > 1 ? ` · ×${s.repetitions}` : ""}
                  </span>
                  <ConfidenceBadge level={s.confidence} />
                </div>
                <h4 className="font-serif text-lg text-foreground leading-tight mb-2">
                  {s.title}
                </h4>
                <div className="space-y-1.5 mb-3">
                  {s.evidence.slice(0, 2).map((e, i) => (
                    <EvidenceQuote key={i}>{e}</EvidenceQuote>
                  ))}
                </div>
                <div className="text-eyebrow mb-1">Inference</div>
                <p className="text-sm text-foreground/85 mb-2 leading-snug">{s.inference}</p>
                <div className="text-eyebrow mb-1">So what</div>
                <p className="text-sm text-primary leading-snug">{s.so_what}</p>
              </article>
            ))}
          </div>
        </section>
      </PageBody>
    </>
  );
}