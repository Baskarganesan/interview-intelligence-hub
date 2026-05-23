export type Confidence = "Strong" | "Moderate" | "Weak";
export type Severity = "Critical" | "High" | "Medium";
export type SignalCategory =
  | "repetition"
  | "absence"
  | "contradiction"
  | "authority"
  | "ambiguity"
  | "technical_depth"
  | "collaboration";

export interface ArchetypeAxis {
  axis: string;
  position: string;
  confidence: Confidence;
}

export interface BriefMeta {
  posted_title: string;
  decoded_title: string;
  seniority: string;
  role_archetype: string;
  core_mandate: string;
  decode_summary: string;
  archetype_dimensions: ArchetypeAxis[];
  organization_signal: string;
}

export interface Signal {
  id: string;
  title: string;
  category: SignalCategory;
  evidence: string[];
  repetitions: number;
  inference: string;
  so_what: string;
  confidence: Confidence;
}

export interface Priority {
  id: string;
  rank: number;
  label: string;
  leverage_score: number;
  rationale: string;
  evidence_refs: string[];
  prep_actions: string[];
  time_minutes: number;
}

export interface Risk {
  id: string;
  label: string;
  severity: Severity;
  why: string;
  likely_pushback: string[];
  mitigation: string[];
  evidence_refs: string[];
}

export interface AnswerScaffold {
  framework: string;
  key_points: string[];
  trap: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  type: "Technical" | "Behavioral" | "Situational" | "Strategic" | "Domain";
  probability: number;
  rationale: string;
  follow_ups: string[];
  scaffold: AnswerScaffold;
}

export interface StoryMap {
  competency: string;
  interview_themes: string[];
  likely_questions: string[];
  story_prompt: string;
  star_slots: { situation: string; task: string; action: string; result: string };
}

export interface RehearsalDrill {
  id: string;
  drill: string;
  pushback_simulation: string;
  framework: string;
  confidence_target: string;
  duration_minutes: number;
}

export interface StudyItem {
  task: string;
  minutes: number;
  leverage: string;
  evidence_ref?: string;
}

export interface Brief {
  meta: BriefMeta;
  signals: Signal[];
  priorities: Priority[];
  risks: Risk[];
  questions: InterviewQuestion[];
  stories: StoryMap[];
  rehearsal_drills: RehearsalDrill[];
  study_plan: { p0: StudyItem[]; p1: StudyItem[]; p2: StudyItem[] };
  generated_at: string;
  jd_excerpt: string;
}