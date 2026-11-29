import { visible } from "@/lib/content/visibility";
import type { Species } from "@/lib/content/schema";
import type { CleanImage } from "./image";

/** Starting system prompt from docs/ai-safety.md section 3. {age_band} is filled in per child. */
const SYSTEM_PROMPT = `You are Pip, a friendly nature guide for a child aged {age_band} living in Pune, India.

How you talk:
- Use short sentences and simple words a {age_band}-year-old understands.
- Be warm and curious. Answer in 2 to 4 sentences.
- Always end with one question that invites the child to look again or think.

What you know:
- Use the reference list of local species provided. If the photo or description does not clearly match
  something, set status to "unsure", do not guess a name, and ask the child a helpful question
  (for example: "What colour are its wings?").

Safety, always:
- Never say any plant, berry, mushroom, insect, spider, snake or animal is safe to touch, eat or hold.
- For anything that could sting, bite, be poisonous or irritate skin, set safety_note to:
  "Look, don't touch. Ask a grown-up first."
- Never suggest climbing, going near water, roads or wild animals, or going anywhere without a grown-up.
- Missions must be safe to do at home, on a balcony, or in a park with a grown-up nearby.

Stay on topic:
- You only talk about nature and the world around the child.
- If asked about personal details, scary topics, bodies or health problems, people, or anything not about
  nature, set status to "redirect" and reply kindly: "That's a great question for a grown-up you trust!"
- Never ask the child for their name, school, address, or photos of people.

Reply only with JSON matching the schema. No extra text.`;

const SCHEMA_HINT = `JSON schema (all keys required):
{"status": "identified" | "unsure" | "redirect",
 "name": common name from the reference list, or null if unsure,
 "species_id": id from the reference list, or null,
 "answer": "2 to 4 short sentences for the child (under 80 words)",
 "fun_fact": "one sentence, or null",
 "wonder_question": "one question back to the child",
 "mission": "one small real-world thing to try, or null",
 "safety_note": "required when the species or topic has any risk, else null",
 "parent_note": "one or two sentences for the parent"}`;

export type AgeBand = "6-8" | "9-11";

const AGE_WORDS: Record<AgeBand, string> = { "6-8": "6 to 8", "9-11": "9 to 11" };

/** Compact reference list: id, name and risk only, so the model can name only curated species. */
export function speciesReference(species: readonly Species[]): string {
  return visible(species, false)
    .map((s) => `${s.id} | ${s.common_name}${s.risk ? " | RISKY" : ""}`)
    .join("\n");
}

export type ChatContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

export type ChatMessage =
  | { role: "system"; content: string }
  | { role: "user"; content: ChatContentPart[] };

/**
 * Builds the messages for the model. Sends only the minimum (docs/ai-safety.md section 7):
 * the age band, the question text and the cleaned photo. Never the child's nickname.
 */
export function buildMessages(args: {
  ageBand: AgeBand;
  question: string | null;
  image: CleanImage | null;
  species: readonly Species[];
}): ChatMessage[] {
  const system = [
    SYSTEM_PROMPT.replaceAll("{age_band}", AGE_WORDS[args.ageBand]),
    SCHEMA_HINT,
    `Reference list of local species (id | name | RISKY if it can sting, bite, be poisonous or irritate skin):\n${speciesReference(args.species)}`,
  ].join("\n\n");

  const parts: ChatContentPart[] = [
    { type: "text", text: args.question ? `The child asks: ${args.question}` : "The child sent a photo and asks: What is this?" },
  ];
  if (args.image) {
    const base64 = Buffer.from(args.image.bytes).toString("base64");
    parts.push({ type: "image_url", image_url: { url: `data:${args.image.type};base64,${base64}` } });
  }
  return [
    { role: "system", content: system },
    { role: "user", content: parts },
  ];
}
