import { createFileRoute } from "@tanstack/react-router";
import { useBrief } from "@/lib/brief-store";
import {
  PageBody,
  PageHeader,
  MissingBriefNotice,
} from "@/components/AppShell";

export const Route = createFileRoute("/rehearsal")({
  head: () => ({
    meta: [
      { title: "Rehearsal — The Decoder" },
      {
        name: "description",
        content: "Tactical drills with simulated interviewer pushback.",
      },
    ],
  }),
  component: RehearsalPage,
});

function RehearsalPage() {
  const { brief } = useBrief();
  if (!brief) return <MissingBriefNotice />;

  return (
    <>
      <PageHeader
        code="06"
        eyebrow="Rehearsal Engine"
        title="Drills designed for the specific pressure of this role."
        lede="Each drill simulates the pushback you are most likely to face. Time-box them. Speak the answer aloud."
      />
      <PageBody>
        <div className="grid md:grid-cols-2 gap-5">
          {brief.rehearsal_drills.map((d, i) => (
            <article
              key={d.id}
              className="border hairline bg-surface flex flex-col"
            >
              <div className="px-5 py-3 border-b hairline flex items-center justify-between bg-surface-elevated">
                <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
                  Drill {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-[10px] text-muted-foreground">
                  ⏱ {d.duration_minutes}m
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="text-eyebrow mb-2">Drill</div>
                <h3 className="font-serif text-lg text-foreground leading-snug mb-4">
                  {d.drill}
                </h3>

                <div className="text-eyebrow mb-2">Interviewer pushback</div>
                <blockquote className="font-serif italic text-sm text-foreground border-l-2 border-destructive pl-3 mb-4 leading-snug">
                  "{d.pushback_simulation}"
                </blockquote>

                <div className="mt-auto pt-4 border-t hairline grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-eyebrow mb-1">Framework</div>
                    <div className="font-mono text-xs text-foreground">{d.framework}</div>
                  </div>
                  <div>
                    <div className="text-eyebrow mb-1">Target</div>
                    <div className="text-sm text-primary leading-snug">
                      {d.confidence_target}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </PageBody>
    </>
  );
}