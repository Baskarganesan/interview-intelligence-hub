import { createServerFn } from "@tanstack/react-start";
import type { Brief } from "./brief-types";

const SYSTEM_PROMPT = `You are THE DECODER — a forensic interview-preparation intelligence engine for senior professionals (PMs, designers, eng leaders, strategy, AI/platform roles).

You do NOT summarize job descriptions. You decode them.

Operating principles:
1. EVIDENCE-GROUNDED. Every inference must cite verbatim quoted phrases from the JD. Quote exact substrings — no paraphrasing inside evidence arrays.
2. CALIBRATED AUTHORITY. Use only "Strong" / "Moderate" / "Weak" confidence. Never invent organizational facts not implied by the text. Mark thin evidence as Weak.
3. PREPARATION COMPRESSION. Reduce cognitive load. Rank by interview leverage, not by topic order in the JD. Cut filler.
4. DECODE, DON'T SUMMARIZE. Surface what the author could NOT state plainly: repeated concepts (count them), conspicuous absences, contradictory requirements, mislead­ing titles, authority/influence tensions, ambiguity zones.
5. EXECUTION-FIRST. Every section tells the candidate what to DO, not what to think about.
6. HIGH SIGNAL DENSITY. No motivational language. No AI hype. No "Get started" prose. No empty platitudes.

You will return a single tool call to record_brief with the full structured brief. Do not return any prose.

Rules per field:
- meta.decoded_title: what this role REALLY is, even if the posted title misleads (e.g. "Platform PM disguised as UX PM").
- meta.archetype_dimensions: 3-5 axes such as "Platform vs Feature", "Builder vs Optimizer", "Strategic vs Execution", "Governance complexity", "Influence requirement", "Org ambiguity". Position is a short phrase, not a number.
- signals: 5-8 entries. Each must include verbatim evidence quotes. Repetitions = count of times the core concept appears across the JD. Categories: repetition | absence | contradiction | authority | ambiguity | technical_depth | collaboration.
- priorities: rank 1..N by interview leverage. leverage_score 1-100. Top 3-5 only. prep_actions are tactical, time-boxed.
- risks: where the candidate is most likely to get exposed. severity Critical/High/Medium. likely_pushback = exact phrases an interviewer would say.
- questions: 6-10 likely interview questions. probability 0-100. scaffold.framework: STAR, CIRCLES, GROWS, Five Whys, Hypothesis-Outcome, or a named approach. trap = the obvious answer that fails.
- stories: 4-6 competency-mapped story prompts with empty STAR slot scaffolding.
- rehearsal_drills: 3-5 tactical drills with simulated pushback.
- study_plan: P0 (must-do, highest leverage), P1 (should-do), P2 (if time). 2-5 items each. minutes summed across P0 must fit a 48-hour prep runway.

Output language is calm, editorial, terminal-grade. No emojis. No exclamation marks.`;

const briefTool = {
  type: "function" as const,
  function: {
    name: "record_brief",
    description: "Record the decoded interview preparation brief.",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        meta: {
          type: "object",
          additionalProperties: false,
          properties: {
            posted_title: { type: "string" },
            decoded_title: { type: "string" },
            seniority: { type: "string" },
            role_archetype: { type: "string" },
            core_mandate: { type: "string" },
            decode_summary: { type: "string" },
            organization_signal: { type: "string" },
            archetype_dimensions: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  axis: { type: "string" },
                  position: { type: "string" },
                  confidence: { type: "string", enum: ["Strong", "Moderate", "Weak"] },
                },
                required: ["axis", "position", "confidence"],
              },
            },
          },
          required: [
            "posted_title",
            "decoded_title",
            "seniority",
            "role_archetype",
            "core_mandate",
            "decode_summary",
            "organization_signal",
            "archetype_dimensions",
          ],
        },
        signals: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              id: { type: "string" },
              title: { type: "string" },
              category: {
                type: "string",
                enum: [
                  "repetition",
                  "absence",
                  "contradiction",
                  "authority",
                  "ambiguity",
                  "technical_depth",
                  "collaboration",
                ],
              },
              evidence: { type: "array", items: { type: "string" } },
              repetitions: { type: "number" },
              inference: { type: "string" },
              so_what: { type: "string" },
              confidence: { type: "string", enum: ["Strong", "Moderate", "Weak"] },
            },
            required: [
              "id",
              "title",
              "category",
              "evidence",
              "repetitions",
              "inference",
              "so_what",
              "confidence",
            ],
          },
        },
        priorities: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              id: { type: "string" },
              rank: { type: "number" },
              label: { type: "string" },
              leverage_score: { type: "number" },
              rationale: { type: "string" },
              evidence_refs: { type: "array", items: { type: "string" } },
              prep_actions: { type: "array", items: { type: "string" } },
              time_minutes: { type: "number" },
            },
            required: [
              "id",
              "rank",
              "label",
              "leverage_score",
              "rationale",
              "evidence_refs",
              "prep_actions",
              "time_minutes",
            ],
          },
        },
        risks: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              id: { type: "string" },
              label: { type: "string" },
              severity: { type: "string", enum: ["Critical", "High", "Medium"] },
              why: { type: "string" },
              likely_pushback: { type: "array", items: { type: "string" } },
              mitigation: { type: "array", items: { type: "string" } },
              evidence_refs: { type: "array", items: { type: "string" } },
            },
            required: [
              "id",
              "label",
              "severity",
              "why",
              "likely_pushback",
              "mitigation",
              "evidence_refs",
            ],
          },
        },
        questions: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              id: { type: "string" },
              question: { type: "string" },
              type: {
                type: "string",
                enum: ["Technical", "Behavioral", "Situational", "Strategic", "Domain"],
              },
              probability: { type: "number" },
              rationale: { type: "string" },
              follow_ups: { type: "array", items: { type: "string" } },
              scaffold: {
                type: "object",
                additionalProperties: false,
                properties: {
                  framework: { type: "string" },
                  key_points: { type: "array", items: { type: "string" } },
                  trap: { type: "string" },
                },
                required: ["framework", "key_points", "trap"],
              },
            },
            required: [
              "id",
              "question",
              "type",
              "probability",
              "rationale",
              "follow_ups",
              "scaffold",
            ],
          },
        },
        stories: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              competency: { type: "string" },
              interview_themes: { type: "array", items: { type: "string" } },
              likely_questions: { type: "array", items: { type: "string" } },
              story_prompt: { type: "string" },
              star_slots: {
                type: "object",
                additionalProperties: false,
                properties: {
                  situation: { type: "string" },
                  task: { type: "string" },
                  action: { type: "string" },
                  result: { type: "string" },
                },
                required: ["situation", "task", "action", "result"],
              },
            },
            required: [
              "competency",
              "interview_themes",
              "likely_questions",
              "story_prompt",
              "star_slots",
            ],
          },
        },
        rehearsal_drills: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              id: { type: "string" },
              drill: { type: "string" },
              pushback_simulation: { type: "string" },
              framework: { type: "string" },
              confidence_target: { type: "string" },
              duration_minutes: { type: "number" },
            },
            required: [
              "id",
              "drill",
              "pushback_simulation",
              "framework",
              "confidence_target",
              "duration_minutes",
            ],
          },
        },
        study_plan: {
          type: "object",
          additionalProperties: false,
          properties: {
            p0: { type: "array", items: { $ref: "#/$defs/studyItem" } },
            p1: { type: "array", items: { $ref: "#/$defs/studyItem" } },
            p2: { type: "array", items: { $ref: "#/$defs/studyItem" } },
          },
          required: ["p0", "p1", "p2"],
        },
      },
      required: [
        "meta",
        "signals",
        "priorities",
        "risks",
        "questions",
        "stories",
        "rehearsal_drills",
        "study_plan",
      ],
      $defs: {
        studyItem: {
          type: "object",
          additionalProperties: false,
          properties: {
            task: { type: "string" },
            minutes: { type: "number" },
            leverage: { type: "string" },
            evidence_ref: { type: "string" },
          },
          required: ["task", "minutes", "leverage"],
        },
      },
    },
  },
};

export const decodeJD = createServerFn({ method: "POST" })
  .inputValidator((d: { jd: string }) => {
    if (!d?.jd || typeof d.jd !== "string") throw new Error("jd is required");
    const trimmed = d.jd.trim();
    if (trimmed.length < 80) throw new Error("Job description is too short to decode.");
    if (trimmed.length > 30000) throw new Error("Job description is too long.");
    return { jd: trimmed };
  })
  .handler(async ({ data }): Promise<Brief> => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("LOVABLE_API_KEY is not configured");

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `Decode the following job description into a structured preparation brief by calling record_brief.\n\n--- JOB DESCRIPTION ---\n${data.jd}\n--- END ---`,
          },
        ],
        tools: [briefTool],
        tool_choice: { type: "function", function: { name: "record_brief" } },
      }),
    });

    if (resp.status === 429) {
      throw new Error("Rate limit reached. Wait a moment, then re-decode.");
    }
    if (resp.status === 402) {
      throw new Error("AI credits exhausted. Top up in Settings → Workspace → Usage.");
    }
    if (!resp.ok) {
      const text = await resp.text();
      console.error("Decoder gateway error", resp.status, text);
      throw new Error("Decode failed. Try again.");
    }

    const payload = await resp.json();
    const call =
      payload?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments ?? null;
    if (!call) {
      console.error("Decoder: no tool call returned", payload);
      throw new Error("Decoder returned no structured brief. Try again.");
    }

    let parsed: Omit<Brief, "generated_at" | "jd_excerpt">;
    try {
      parsed = typeof call === "string" ? JSON.parse(call) : call;
    } catch (e) {
      console.error("Decoder parse error", e, call);
      throw new Error("Decoder output was malformed. Try again.");
    }

    const normalized = normalizeBrief(parsed);

    return {
      ...normalized,
      generated_at: new Date().toISOString(),
      jd_excerpt: data.jd.slice(0, 280),
    };
  });

// ---------- Normalization ----------
// Models occasionally emit empty {} entries inside required arrays. We drop
// items missing primary fields and coerce safe defaults so the UI never
// renders "undefined".
function normalizeBrief(
  b: Omit<Brief, "generated_at" | "jd_excerpt">,
): Omit<Brief, "generated_at" | "jd_excerpt"> {
  const cleanStudy = (arr: unknown): Brief["study_plan"]["p0"] => {
    if (!Array.isArray(arr)) return [];
    return arr
      .map((it: any) => ({
        task: typeof it?.task === "string" ? it.task.trim() : "",
        minutes:
          typeof it?.minutes === "number" && isFinite(it.minutes)
            ? Math.max(0, Math.round(it.minutes))
            : 0,
        leverage:
          typeof it?.leverage === "string" && it.leverage.trim()
            ? it.leverage.trim()
            : "—",
        evidence_ref:
          typeof it?.evidence_ref === "string" && it.evidence_ref.trim()
            ? it.evidence_ref.trim()
            : undefined,
      }))
      .filter((it) => it.task.length > 0);
  };

  const sp = b.study_plan ?? ({} as Brief["study_plan"]);
  return {
    ...b,
    study_plan: {
      p0: cleanStudy(sp.p0),
      p1: cleanStudy(sp.p1),
      p2: cleanStudy(sp.p2),
    },
  };
}