import type { TrackFn } from "@/lib/analytics/events";
import { ALL_SPECIES } from "@/lib/content/species";
import { AiBusyError } from "./client";
import type { CleanImage } from "./image";
import { buildMessages, type AgeBand, type ChatMessage } from "./prompt";
import { filterModelReply, preCheckQuestion, REDIRECT_ANSWER } from "./safety";
import {
  BUSY_LINE,
  DAILY_QUESTION_LIMIT,
  FALLBACK_LINE,
  LIMIT_LINE,
  type AskAnswer,
  type AskResponse,
} from "./schema";

export type InputType = "text" | "voice" | "photo";

export type AskInput = {
  question: string | null;
  image: CleanImage | null;
  inputType: InputType;
};

export type AskDeps = {
  ageBand: AgeBand;
  /** Questions this child already asked today (Pune time). */
  questionsToday: number;
  callModel: (messages: ChatMessage[]) => Promise<string>;
  track: TrackFn;
};

/** What we save to the child's journal. Never photos; never personal details. */
export type JournalEntry = {
  input_type: InputType;
  question_text: string | null;
  had_photo: boolean;
  status: AskAnswer["status"];
  answer: AskAnswer;
};

export type AskResult = { response: AskResponse; journal: JournalEntry | null };

export const FALLBACK_ANSWER: AskAnswer = {
  status: "fallback",
  name: null,
  speciesId: null,
  answer: FALLBACK_LINE,
  funFact: null,
  wonderQuestion: null,
  mission: null,
  safetyNote: null,
};

/**
 * The full Ask flow from docs/ai-safety.md section 1, after input checks and EXIF removal:
 * daily limit -> grown-up topics -> prompt -> model -> schema and safety filter -> fallback.
 */
export async function answerQuestion(input: AskInput, deps: AskDeps): Promise<AskResult> {
  const journal = (answer: AskAnswer, keepText = true): JournalEntry => ({
    input_type: input.inputType,
    question_text: keepText ? input.question : null,
    had_photo: input.image !== null,
    status: answer.status,
    answer,
  });

  // 1. Daily limit: no AI call after 30 questions.
  if (deps.questionsToday >= DAILY_QUESTION_LIMIT) {
    return { response: { kind: "limit", message: LIMIT_LINE }, journal: null };
  }

  // 2. Personal or health questions go to a grown-up, without calling the AI.
  const pre = preCheckQuestion(input.question);
  if (pre.redirect) {
    return { response: { kind: "answer", answer: REDIRECT_ANSWER }, journal: journal(REDIRECT_ANSWER, pre.keepText) };
  }

  // 3. Prompt and model call.
  const messages = buildMessages({ ageBand: deps.ageBand, question: input.question, image: input.image, species: ALL_SPECIES });
  let raw: string;
  try {
    raw = await deps.callModel(messages);
  } catch (error) {
    if (error instanceof AiBusyError) {
      return { response: { kind: "busy", message: BUSY_LINE }, journal: null };
    }
    deps.track("ai_fallback", { reason: "provider_error" });
    return { response: { kind: "answer", answer: FALLBACK_ANSWER }, journal: journal(FALLBACK_ANSWER) };
  }

  // 4. Schema check and safety filter.
  const filtered = filterModelReply(raw, input.question);
  if (!filtered.ok) {
    deps.track("ai_fallback", { reason: filtered.reason });
    return { response: { kind: "answer", answer: FALLBACK_ANSWER }, journal: journal(FALLBACK_ANSWER) };
  }
  return { response: { kind: "answer", answer: filtered.answer }, journal: journal(filtered.answer) };
}
