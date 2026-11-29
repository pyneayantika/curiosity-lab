import { z } from "zod";

/** The JSON the model must return (docs/ai-safety.md section 2). Anything else is rejected. */
export const modelAnswerSchema = z.object({
  status: z.enum(["identified", "unsure", "redirect"]),
  name: z.string().min(1).nullable(),
  species_id: z.string().min(1).nullable(),
  answer: z.string().min(1),
  fun_fact: z.string().min(1).nullable(),
  wonder_question: z.string().min(1),
  mission: z.string().min(1).nullable(),
  safety_note: z.string().min(1).nullable(),
  parent_note: z.string().min(1),
});

export type ModelAnswer = z.infer<typeof modelAnswerSchema>;

/** What the child's answer card receives. Always produced by our server, never raw model output. */
export type AskAnswer = {
  status: "identified" | "unsure" | "redirect" | "fallback";
  name: string | null;
  speciesId: string | null;
  answer: string;
  funFact: string | null;
  wonderQuestion: string | null;
  mission: string | null;
  safetyNote: string | null;
};

/** What the route sends back to the Ask screen. */
export type AskResponse =
  | { kind: "answer"; answer: AskAnswer }
  | { kind: "limit"; message: string }
  | { kind: "busy"; message: string }
  | { kind: "error"; message: string };

export const SAFETY_LINE = "Look, don't touch. Ask a grown-up first.";
export const SNAKE_LINE = "Move away slowly and tell a grown-up.";
export const REDIRECT_LINE = "That's a great question for a grown-up you trust!";
export const FALLBACK_LINE = "Hmm, I'm not sure about that one. Let's look together with a grown-up!";
export const LIMIT_LINE = "You asked so many great questions today! Come back tomorrow 🌙";
export const BUSY_LINE = "Pip needs a little rest. Come back in a little while!";
export const ERROR_LINE = "Oops! Pip couldn't hear that. Let's try again.";

export const DAILY_QUESTION_LIMIT = 30;
export const MAX_ANSWER_WORDS = 80;
export const MAX_QUESTION_CHARS = 300;
