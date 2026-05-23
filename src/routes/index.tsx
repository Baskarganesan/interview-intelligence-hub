import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { decodeJD } from "@/lib/decode.functions";
import { SAMPLE_JD } from "@/lib/sample-jd";
import { useBrief } from "@/lib/brief-store";
import {
  PageHeader,
  PageBody,
  ConfidenceBadge,
  EvidenceQuote,
} from "@/components/AppShell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Decode — The Decoder" },
      {
        name: "description",
        content:
          "Paste a job description and decode the role's real priorities, hidden signals and interview risks.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [jd, setJd] = useState("");
  const { brief, setBrief } = useBrief();
  const navigate = useNavigate();
  const decodeFn = useServerFn(decodeJD);

  const mutation = useMutation({
    mutationFn: (text: string) => decodeFn({ data: { jd: text } }),
    onSuccess: (b) => {
      setBrief(b);
      toast.success("BRIEF GENERATED", {
        description: `${b.signals.length} signals · ${b.priorities.length} priorities`,
      });
      navigate({ to: "/priorities" });
    },
    onError: (e: Error) => {
      toast.error("DECODE FAILED", { description: e.message });
    },
  });

  const wordCount = jd.trim() ? jd.trim().split(/\s+/).length : 0;

  return (
    <>
      <PageHeader
        code="01"
        eyebrow="Decode console"
        title="Decode the role beneath the posting."
        lede="Paste a job description. The system extracts repeated concepts, infers the role architecture, and routes preparation effort by interview leverage."
      />
      <PageBody>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
          {/* Console */}
          <div className="border hairline bg-surface">
            <div className="flex items-center justify-between px-4 py-2 border-b hairline bg-surface-elevated">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                <span className="size-1.5 bg-primary" />
                Input — Job Description
              </div>
              <div className="font-mono text-[10px] text-muted-foreground">
                {wordCount} words / {jd.length} chars
              </div>
            </div>
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste the full job description here. The more verbatim text the better — the system reads what the author could not say plainly."
              spellCheck={false}
              className="block w-full min-h-[420px] p-5 bg-transparent font-mono text-[13px] leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:outline-none resize-none"
            />
            <div className="flex items-center justify-between px-4 py-3 border-t hairline bg-surface-elevated">
              <button
                onClick={() => setJd(SAMPLE_JD)}
                disabled={mutation.isPending}
                className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors disabled:opacity-40"
              >
                ↘ Load sample JD (Teradata)
              </button>
              <button
                onClick={() => mutation.mutate(jd)}
                disabled={mutation.isPending || jd.trim().length < 80}
                className="group inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-widest disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 transition"
              >
                {mutation.isPending ? (
                  <>
                    <span className="size-2 bg-primary-foreground animate-pulse" />
                    Decoding…
                  </>
                ) : (
                  <>
                    ▸ Decode JD
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Side rail */}
          <aside className="space-y-6">
            <div className="border hairline p-5 bg-surface">
              <div className="text-eyebrow mb-3">Operating thesis</div>
              <p className="font-serif text-base leading-snug text-foreground">
                Every job description is a coded message written within HR
                constraints. Decode the intent — don't summarize the surface.
              </p>
            </div>

            <div className="space-y-3">
              <div className="text-eyebrow">What runs on decode</div>
              <ul className="space-y-2">
                {[
                  ["EXTRACT", "Signals, repetitions, absences, contradictions"],
                  ["INFER", "Role architecture, governance, authority"],
                  ["PRIORITIZE", "Top preparation leverage, ranked"],
                  ["EXPOSE", "Likely interview risks and pushback"],
                  ["REHEARSE", "Question scaffolds, traps, drills"],
                ].map(([k, v]) => (
                  <li key={k} className="flex gap-3">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-primary w-20 shrink-0 pt-0.5">
                      {k}
                    </span>
                    <span className="text-sm text-foreground/85 leading-snug">{v}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t hairline pt-4 space-y-2">
              <div className="text-eyebrow">Privacy</div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                JDs are sent once to decode. Nothing is stored beyond your
                session.
              </p>
            </div>
          </aside>
        </div>

        {/* Existing brief context */}
        {brief && !mutation.isPending && (
          <section className="mt-12 border hairline bg-surface">
            <div className="px-6 py-4 border-b hairline flex items-center justify-between">
              <div>
                <div className="text-eyebrow mb-1">Active brief</div>
                <div className="font-serif text-xl text-foreground">
                  {brief.meta.decoded_title}
                </div>
                <div className="font-mono text-[10px] text-muted-foreground mt-1">
                  Posted as: {brief.meta.posted_title} · {brief.meta.seniority}
                </div>
              </div>
              <a
                href="/priorities"
                className="font-mono text-xs uppercase tracking-widest text-primary hover:underline"
              >
                Open priorities →
              </a>
            </div>
            <div className="p-6 grid md:grid-cols-2 gap-6">
              <div>
                <div className="text-eyebrow mb-2">Core mandate</div>
                <p className="font-serif text-lg leading-snug text-foreground">
                  {brief.meta.core_mandate}
                </p>
              </div>
              <div>
                <div className="text-eyebrow mb-2">Decode summary</div>
                <p className="text-sm leading-relaxed text-foreground/85">
                  {brief.meta.decode_summary}
                </p>
              </div>
            </div>

            {brief.meta.archetype_dimensions?.length ? (
              <div className="border-t hairline px-6 py-5">
                <div className="text-eyebrow mb-3">Role architecture</div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {brief.meta.archetype_dimensions.map((d) => (
                    <div key={d.axis} className="border hairline p-3">
                      <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                        {d.axis}
                      </div>
                      <div className="font-serif text-base text-foreground leading-tight mb-2">
                        {d.position}
                      </div>
                      <ConfidenceBadge level={d.confidence} />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {brief.signals?.[0] && (
              <div className="border-t hairline px-6 py-5">
                <div className="text-eyebrow mb-3">Lead signal</div>
                <div className="font-serif text-lg text-foreground mb-3">
                  {brief.signals[0].title}
                </div>
                <div className="space-y-2">
                  {brief.signals[0].evidence.slice(0, 2).map((e, i) => (
                    <EvidenceQuote key={i}>{e}</EvidenceQuote>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </PageBody>
    </>
  );
}
