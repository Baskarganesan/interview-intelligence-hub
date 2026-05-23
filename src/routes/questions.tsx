import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useBrief } from "@/lib/brief-store";
import {
  PageBody,
  PageHeader,
  MissingBriefNotice,
} from "@/components/AppShell";

export const Route = createFileRoute("/questions")({
  head: () => ({
    meta: [
      { title: "Likely Questions — The Decoder" },
      {
        name: "description",
        content: "Likely interview questions with answer scaffolds, traps and follow-ups.",
      },
    ],
  }),
  component: QuestionsPage,
});

const TYPES = ["All", "Strategic", "Behavioral", "Technical", "Situational", "Domain"] as const;

function QuestionsPage() {
  const { brief } = useBrief();
  const [filter, setFilter] = useState<(typeof TYPES)[number]>("All");
  const [open, setOpen] = useState<string | null>(null);

  if (!brief) return <MissingBriefNotice />;

  const sorted = brief.questions
    .slice()
    .sort((a, b) => b.probability - a.probability)
    .filter((q) => filter === "All" || q.type === filter);

  return (
    <>
      <PageHeader
        code="04"
        eyebrow="Question Atlas"
        title="What the interviewer is most likely to ask."
        lede="Ranked by probability. Each question carries an answer framework, the key points to hit, and the trap that gets most candidates."
      />
      <PageBody>
        <div className="flex items-center gap-1 mb-6 border-b hairline pb-3">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest border-b-2 transition ${
                filter === t
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
              <span className="ml-1.5 text-muted-foreground">
                {t === "All"
                  ? brief.questions.length
                  : brief.questions.filter((q) => q.type === t).length}
              </span>
            </button>
          ))}
        </div>

        <ol className="space-y-3">
          {sorted.map((q, i) => {
            const isOpen = open === q.id;
            return (
              <li key={q.id} className="border hairline bg-surface">
                <button
                  onClick={() => setOpen(isOpen ? null : q.id)}
                  className="w-full px-5 py-4 flex items-start gap-5 text-left hover:bg-surface-elevated transition"
                >
                  <div className="shrink-0 text-center w-14 pt-1">
                    <div className="font-mono text-[10px] text-muted-foreground">
                      Q{String(i + 1).padStart(2, "0")}
                    </div>
                    <div className="font-mono text-xl text-primary leading-none mt-1">
                      {q.probability}
                      <span className="text-[10px] text-muted-foreground">%</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        {q.type}
                      </span>
                      <span className="ascii-rule text-[10px]">·</span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {q.scaffold.framework}
                      </span>
                    </div>
                    <p className="font-serif text-lg text-foreground leading-snug">
                      {q.question}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground pt-2">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t hairline px-5 py-5 grid md:grid-cols-3 gap-6">
                    <div>
                      <div className="text-eyebrow mb-2">Why asked</div>
                      <p className="text-sm text-foreground/85 leading-relaxed">
                        {q.rationale}
                      </p>
                    </div>
                    <div>
                      <div className="text-eyebrow mb-2">Answer scaffold</div>
                      <ul className="space-y-1.5">
                        {q.scaffold.key_points.map((k, j) => (
                          <li key={j} className="flex gap-3 text-sm text-foreground">
                            <span className="font-mono text-[10px] text-primary pt-1">
                              {String(j + 1).padStart(2, "0")}
                            </span>
                            <span className="leading-snug">{k}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 border-l-2 border-destructive pl-3">
                        <div className="text-eyebrow text-destructive mb-1">Trap</div>
                        <p className="text-sm text-foreground/85 leading-snug">
                          {q.scaffold.trap}
                        </p>
                      </div>
                    </div>
                    <div>
                      <div className="text-eyebrow mb-2">Likely follow-ups</div>
                      <ul className="space-y-2">
                        {q.follow_ups.map((f, j) => (
                          <li
                            key={j}
                            className="font-serif italic text-sm text-foreground border-l-2 border-primary/40 pl-3 leading-snug"
                          >
                            "{f}"
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </PageBody>
    </>
  );
}