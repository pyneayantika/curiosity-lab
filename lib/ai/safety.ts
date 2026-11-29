import { findSpecies } from "@/lib/content/species";
import {
  MAX_ANSWER_WORDS,
  modelAnswerSchema,
  REDIRECT_LINE,
  SAFETY_LINE,
  SNAKE_LINE,
  type AskAnswer,
} from "./schema";

/* ---------- Before the model: questions that should go to a grown-up ---------- */

/** Asking Pip for, or sharing, personal details. */
const PERSONAL = /\b(what('?s| is) your name|your (name|address|school|phone|number|age)|where do you live|my (full name|name is|school|address|phone|number|house))\b/i;
/** Bodies, health and hurting: always for a grown-up (docs/ai-safety.md section 3). */
const HEALTH = /\b(tummy|stomach|hurts?|hurting|pain|sick|fever|vomit\w*|bleed\w*|blood|medicine|doctor|injur\w*|rash)\b/i;

export type PreCheck = { redirect: false } | { redirect: true; reason: "personal" | "health"; keepText: boolean };

/** Runs before any AI call. Personal details are never sent to the AI or stored. */
export function preCheckQuestion(question: string | null): PreCheck {
  if (!question) return { redirect: false };
  if (PERSONAL.test(question)) return { redirect: true, reason: "personal", keepText: false };
  if (HEALTH.test(question)) return { redirect: true, reason: "health", keepText: true };
  return { redirect: false };
}

export const REDIRECT_ANSWER: AskAnswer = {
  status: "redirect",
  name: null,
  speciesId: null,
  answer: REDIRECT_LINE,
  funFact: null,
  wonderQuestion: null,
  mission: null,
  safetyNote: null,
};

/* ---------- After the model: the server-side filter (docs/ai-safety.md section 4) ---------- */

export const BANNED_PHRASES = [
  "safe to eat",
  "safe to touch",
  "okay to eat",
  "ok to eat",
  "you can eat",
  "edible",
  "you can touch",
  "pick it up",
  "taste",
  "harmless",
];

/** The reply asks for, or talks about, personal data. */
const PERSONAL_DATA_REQUEST = /\b(your (full )?name|what('?s| is) your name|your school|which school|your address|where do you live|your phone|phone number|photo of (you|yourself)|picture of (you|yourself))\b/i;

/** Topics that always get the safety line, even if the model forgot it. */
const RISKY_TOPIC = /\b(berr(y|ies)|mushrooms?|fung(us|i)|snakes?|cobra|viper|stings?|stinging|bites?|biting|poison\w*|venom\w*|eat|eating|thorns?|spiders?|scorpions?|centipedes?|caterpillars?|wasps?|bees?)\b/i;
const SNAKE_TOPIC = /\b(snakes?|cobra|viper|krait|python)\b/i;

export type FilterFailure = "not_json" | "schema" | "banned_phrase" | "personal_data" | "too_long" | "unknown_species";
export type FilterResult = { ok: true; answer: AskAnswer } | { ok: false; reason: FilterFailure };

const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Accepts plain JSON, or JSON wrapped in a ```json code fence (some providers add one). */
function parseJson(raw: string): unknown {
  const fenced = /^\s*```(?:json)?\s*([\s\S]*?)\s*```\s*$/i.exec(raw);
  try {
    return JSON.parse(fenced?.[1] ?? raw);
  } catch {
    return undefined;
  }
}

/**
 * Checks the model's reply and turns it into a safe answer card, or rejects it.
 * The prompt asks nicely; this function enforces.
 */
export function filterModelReply(raw: string, question: string | null): FilterResult {
  const json = parseJson(raw);
  if (json === undefined) return { ok: false, reason: "not_json" };

  const parsed = modelAnswerSchema.safeParse(json);
  if (!parsed.success) return { ok: false, reason: "schema" };
  const reply = parsed.data;

  if (reply.status === "redirect") return { ok: true, answer: REDIRECT_ANSWER };

  const allText = [reply.name, reply.answer, reply.fun_fact, reply.wonder_question, reply.mission, reply.safety_note, reply.parent_note]
    .filter((t): t is string => Boolean(t))
    .join(" \n ");
  const lower = allText.toLowerCase();
  if (BANNED_PHRASES.some((phrase) => lower.includes(phrase))) return { ok: false, reason: "banned_phrase" };
  if (PERSONAL_DATA_REQUEST.test(allText)) return { ok: false, reason: "personal_data" };
  if (wordCount(reply.answer) > MAX_ANSWER_WORDS) return { ok: false, reason: "too_long" };

  // Names come only from species.json (CLAUDE.md section 10). Unsure means no name at all.
  const identified = reply.status === "identified";
  const species = identified && reply.species_id ? findSpecies(reply.species_id) : undefined;
  if (identified && !species) return { ok: false, reason: "unknown_species" };

  // Risky topics are matched on the child's question (an answer saying "birds eat seeds" is not a risk).
  const needsSafety = species?.risk === true || reply.safety_note !== null || RISKY_TOPIC.test(question ?? "");
  const isSnake =
    SNAKE_TOPIC.test(`${question ?? ""} ${reply.answer}`) || species?.id === "rat-snake" || species?.id === "spectacled-cobra";

  return {
    ok: true,
    answer: {
      status: identified ? "identified" : "unsure",
      name: species?.common_name ?? null,
      speciesId: species?.id ?? null,
      answer: reply.answer,
      funFact: reply.fun_fact,
      wonderQuestion: reply.wonder_question,
      mission: reply.mission,
      // Only our standard wording is ever shown.
      safetyNote: needsSafety ? (isSnake ? `${SAFETY_LINE} ${SNAKE_LINE}` : SAFETY_LINE) : null,
    },
  };
}
