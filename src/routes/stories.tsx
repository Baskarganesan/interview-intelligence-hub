import { createFileRoute } from "@tanstack/react-router";
import { useBrief } from "@/lib/brief-store";
import {
  PageBody,
  PageHeader,
  MissingBriefNotice,
} from "@/components/AppShell";

export const Route = createFileRoute("/stories")({
  head: () => ({
    meta: [
      { title: "Story Mapper — The Decoder" },
      {
        name: "description",
        content: "Map past experiences to the competencies this role will test.",
      },
    ],
  }),
  component: StoriesPage,
});

function StoriesPage() {
  const { brief } = useBrief();
  if (!brief) return <MissingBriefNotice />;

  return (
    <>
      <PageHeader
        code="05"
        eyebrow="Story Mapper"
        title="Map your experiences to the competencies this role tests."
        lede="For each competency, a prompt and an empty STAR scaffold to populate before the interview."
      />
      <PageBody>
        <div className="space-y-6">
          {brief.stories.map((s, i) => (
            <article key={i} className="border hairline bg-surface">
              <div className="px-5 py-3 border-b hairline flex items-center justify-between bg-surface-elevated">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
                    Story · {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-serif text-lg text-foreground">
                    {s.competency}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {s.interview_themes.map((t, j) => (
                    <span
                      key={j}
                      className="font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 border hairline text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-[1fr_1.4fr] gap-0">
                <div className="p-5 border-r hairline">
                  <div className="text-eyebrow mb-2">Recall prompt</div>
                  <p className="font-serif text-base text-foreground leading-snug mb-4">
                    {s.story_prompt}
                  </p>

                  <div className="text-eyebrow mb-2">Maps to questions</div>
                  <ul className="space-y-1.5">
                    {s.likely_questions.map((q, j) => (
                      <li key={j} className="flex gap-3 text-sm text-foreground/85">
                        <span className="font-mono text-[10px] text-primary pt-1">→</span>
                        <span className="leading-snug">{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 grid grid-cols-2 gap-px bg-rule">
                  {(["situation", "task", "action", "result"] as const).map((k) => (
                    <div key={k} className="bg-surface p-3">
                      <div className="text-eyebrow mb-1">{k}</div>
                      <p className="text-sm text-foreground/85 leading-snug min-h-[3rem]">
                        {s.star_slots[k] || (
                          <span className="text-muted-foreground italic">
                            — to populate —
                          </span>
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </PageBody>
    </>
  );
}