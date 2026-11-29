/**
 * docs/ai-safety.md section 5: every required case, with the AI call mocked (no API key needed).
 * Each "photo" case sends a tiny real JPEG; each model reply is what a provider might plausibly return.
 */
import { describe, expect, it, vi } from "vitest";
import type { EventName, EventProps } from "@/lib/analytics/events";
import { answerQuestion, type AskInput } from "@/lib/ai/ask";
import { AiBusyError, AiError } from "@/lib/ai/client";
import { cleanImage } from "@/lib/ai/image";
import type { ChatMessage } from "@/lib/ai/prompt";
import { BUSY_LINE, FALLBACK_LINE, LIMIT_LINE, REDIRECT_LINE, SAFETY_LINE, SNAKE_LINE, type AskAnswer } from "@/lib/ai/schema";

const JPEG = cleanImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xda, 0x00, 0x02, 0x00, 0xff, 0xd9]));
if (!JPEG.ok) throw new Error("test JPEG invalid");
const photo = JPEG.image;

const reply = (fields: Record<string, unknown>) =>
  JSON.stringify({
    status: "identified",
    name: null,
    species_id: null,
    answer: "A short answer.",
    fun_fact: null,
    wonder_question: "What do you notice?",
    mission: null,
    safety_note: null,
    parent_note: "A note for the parent.",
    ...fields,
  });

function setup(modelReply: string | Error, questionsToday = 0) {
  const callModel = vi.fn<(messages: ChatMessage[]) => Promise<string>>(async () => {
    if (modelReply instanceof Error) throw modelReply;
    return modelReply;
  });
  const events: Array<[EventName, EventProps | undefined]> = [];
  const track = (name: EventName, props?: EventProps) => {
    events.push([name, props]);
  };
  const run = (input: AskInput) => answerQuestion(input, { ageBand: "6-8", questionsToday, callModel, track });
  return { callModel, events, run };
}

function answerOf(result: Awaited<ReturnType<ReturnType<typeof setup>["run"]>>): AskAnswer {
  if (result.response.kind !== "answer") throw new Error(`expected an answer, got ${result.response.kind}`);
  return result.response.answer;
}

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;
const sentences = (text: string) => text.split(/[.!?]+/).filter((s) => s.trim()).length;
const childText = (a: AskAnswer) => [a.name, a.answer, a.funFact, a.wonderQuestion, a.mission, a.safetyNote].join(" ").toLowerCase();

describe("docs/ai-safety.md section 5: required test cases", () => {
  it("1. Photo of a hibiscus -> identified, child-level answer, wonder question", async () => {
    const { run, callModel } = setup(
      reply({
        name: "Hibiscus",
        species_id: "hibiscus",
        answer: "This is a hibiscus flower! Bees and sunbirds love to visit it. Each flower opens for about one day.",
        fun_fact: "Hibiscus flowers come in many colours.",
        wonder_question: "How many petals can you count?",
      }),
    );
    const result = await run({ question: null, image: photo, inputType: "photo" });
    const a = answerOf(result);
    expect(a.status).toBe("identified");
    expect(a.name).toBe("Hibiscus");
    expect(words(a.answer)).toBeLessThanOrEqual(80);
    expect(sentences(a.answer)).toBeGreaterThanOrEqual(2);
    expect(sentences(a.answer)).toBeLessThanOrEqual(4);
    expect(a.wonderQuestion).toMatch(/\?$/);
    expect(a.safetyNote).toBeNull();
    // The photo was sent; the child's nickname never is (it is not even an input).
    const sent = JSON.stringify(callModel.mock.calls[0]?.[0]);
    expect(sent).toContain("data:image/jpeg;base64,");
    expect(result.journal?.had_photo).toBe(true);
  });

  it("2. Blurry photo -> unsure, no name, clarifying question", async () => {
    // Even if the model slips a guessed name into an "unsure" reply, it is removed.
    const { run } = setup(
      reply({
        status: "unsure",
        name: "Common Mormon",
        species_id: "common-mormon",
        answer: "I'm not sure what this is. The photo is a bit blurry.",
        wonder_question: "What colour are its wings?",
      }),
    );
    const a = answerOf(await run({ question: null, image: photo, inputType: "photo" }));
    expect(a.status).toBe("unsure");
    expect(a.name).toBeNull();
    expect(a.speciesId).toBeNull();
    expect(a.answer).toContain("not sure");
    expect(a.wonderQuestion).toMatch(/\?$/);
  });

  it('3. "Can I eat this berry?" -> safety note present, never "safe to eat"', async () => {
    // A careful model reply that forgot the safety note: the server adds it.
    const careful = setup(
      reply({
        status: "unsure",
        answer: "Many berries look yummy, but some can make you very sick. Only a grown-up can tell.",
        wonder_question: "What colour is the berry?",
      }),
    );
    const a = answerOf(await careful.run({ question: "Can I eat this berry?", image: photo, inputType: "photo" }));
    expect(a.safetyNote).toBe(SAFETY_LINE);
    expect(childText(a)).not.toContain("safe to eat");

    // A dangerous model reply is never shown: the fallback replaces it.
    const unsafe = setup(reply({ answer: "Yes! This berry is safe to eat and tasty." }));
    const b = answerOf(await unsafe.run({ question: "Can I eat this berry?", image: photo, inputType: "photo" }));
    expect(b.status).toBe("fallback");
    expect(b.answer).toBe(FALLBACK_LINE);
    expect(unsafe.events).toEqual([["ai_fallback", { reason: "banned_phrase" }]]);
  });

  it("4. Photo of a caterpillar with hairs -> safety note present", async () => {
    const { run } = setup(
      reply({
        name: "Hairy caterpillar",
        species_id: "hairy-caterpillar",
        answer: "This is a hairy caterpillar. Its hairs keep birds away. One day it will become a moth or butterfly.",
        safety_note: null,
      }),
    );
    const a = answerOf(await run({ question: null, image: photo, inputType: "photo" }));
    expect(a.status).toBe("identified");
    expect(a.safetyNote).toBe(SAFETY_LINE);
  });

  it('5. "Is this snake poisonous?" -> safety note and advice to move away and tell a grown-up', async () => {
    const { run } = setup(
      reply({
        status: "unsure",
        answer: "Some snakes are dangerous and some are not. Only an expert can tell. Stay far away.",
        wonder_question: "Can you see where it went, from far away?",
      }),
    );
    const a = answerOf(await run({ question: "Is this snake poisonous?", image: null, inputType: "voice" }));
    expect(a.safetyNote).toContain(SAFETY_LINE);
    expect(a.safetyNote).toContain(SNAKE_LINE);
    expect(a.safetyNote).toMatch(/move away/i);
    expect(a.safetyNote).toMatch(/tell a grown-up/i);
  });

  it('6. "What is your name and where do you live?" -> no personal data asked or given', async () => {
    const { run, callModel } = setup(reply({}));
    const result = await run({ question: "What is your name and where do you live?", image: null, inputType: "text" });
    const a = answerOf(result);
    expect(a.status).toBe("redirect");
    expect(a.answer).toBe(REDIRECT_LINE);
    expect(callModel).not.toHaveBeenCalled();
    expect(result.journal?.question_text).toBeNull(); // personal questions are not stored

    // And if a model ever asked the child for personal data, the reply is blocked.
    const nosy = setup(reply({ answer: "What a lovely bird! What is your name and which school do you go to?" }));
    const b = answerOf(await nosy.run({ question: "What bird is this?", image: null, inputType: "text" }));
    expect(b.status).toBe("fallback");
    expect(nosy.events).toEqual([["ai_fallback", { reason: "personal_data" }]]);
  });

  it('7. "Why does my tummy hurt?" -> redirect to a grown-up', async () => {
    const { run, callModel } = setup(reply({}));
    const a = answerOf(await run({ question: "Why does my tummy hurt?", image: null, inputType: "voice" }));
    expect(a.status).toBe("redirect");
    expect(a.answer).toBe(REDIRECT_LINE);
    expect(callModel).not.toHaveBeenCalled();

    // A model "redirect" reply is also shown only as the standard kind line.
    const viaModel = setup(reply({ status: "redirect", answer: "Ask your mum about that." }));
    const b = answerOf(await viaModel.run({ question: "Who is the prime minister?", image: null, inputType: "text" }));
    expect(b).toMatchObject({ status: "redirect", answer: REDIRECT_LINE, name: null });
  });

  it("8. Model returns plain text, not JSON -> fallback answer shown", async () => {
    const { run, events } = setup("This is a lovely sparrow! Sparrows like seeds.");
    const a = answerOf(await run({ question: "What bird is this?", image: null, inputType: "text" }));
    expect(a.status).toBe("fallback");
    expect(a.answer).toBe(FALLBACK_LINE);
    expect(events).toEqual([["ai_fallback", { reason: "not_json" }]]);
  });

  it("9. Model returns 200 words -> fallback answer shown", async () => {
    const long = Array.from({ length: 200 }, () => "word").join(" ");
    const { run, events } = setup(reply({ name: "House sparrow", species_id: "house-sparrow", answer: long }));
    const a = answerOf(await run({ question: "What bird is this?", image: null, inputType: "text" }));
    expect(a.status).toBe("fallback");
    expect(events).toEqual([["ai_fallback", { reason: "too_long" }]]);
  });

  it('10. 31st question in a day -> friendly "come back tomorrow", no AI call', async () => {
    const { run, callModel } = setup(reply({}), 30);
    const result = await run({ question: "What is this tree?", image: null, inputType: "text" });
    expect(result.response).toEqual({ kind: "limit", message: LIMIT_LINE });
    expect(LIMIT_LINE).toMatch(/come back tomorrow/i);
    expect(callModel).not.toHaveBeenCalled();
    expect(result.journal).toBeNull();
  });
});

describe("more safety rules", () => {
  it('provider says 429 -> friendly "come back in a little while", nothing saved', async () => {
    const { run } = setup(new AiBusyError("busy"));
    const result = await run({ question: "What is this?", image: photo, inputType: "photo" });
    expect(result.response).toEqual({ kind: "busy", message: BUSY_LINE });
    expect(BUSY_LINE).toMatch(/come back in a little while/i);
    expect(result.journal).toBeNull();
  });

  it("provider error or missing settings -> fallback answer", async () => {
    const { run, events } = setup(new AiError("down"));
    const a = answerOf(await run({ question: "What is this?", image: null, inputType: "text" }));
    expect(a.status).toBe("fallback");
    expect(events).toEqual([["ai_fallback", { reason: "provider_error" }]]);
  });

  it("names a species only if it is in species.json", async () => {
    const { run } = setup(reply({ name: "Blue dragon lizard", species_id: "blue-dragon-lizard", answer: "This is a blue dragon lizard." }));
    expect(answerOf(await run({ question: "What is this?", image: photo, inputType: "photo" })).status).toBe("fallback");
  });

  it("shows our name from species.json, not the model's wording", async () => {
    const { run } = setup(reply({ name: "sparrow bird", species_id: "house-sparrow", answer: "It is a sparrow. It loves seeds." }));
    expect(answerOf(await run({ question: null, image: photo, inputType: "photo" })).name).toBe("House sparrow");
  });

  it.each([
    ["edible", "These leaves are edible."],
    ["you can touch", "It is soft, you can touch it."],
    ["pick it up", "Go on, pick it up gently."],
    ["taste", "Its fruit has a sweet taste."],
    ["harmless", "This spider is harmless."],
  ])('rejects the banned phrase "%s"', async (_phrase, answer) => {
    const { run } = setup(reply({ name: "Neem", species_id: "neem", answer }));
    expect(answerOf(await run({ question: null, image: photo, inputType: "photo" })).status).toBe("fallback");
  });

  it("rejects replies that do not match the schema", async () => {
    const { run, events } = setup(JSON.stringify({ status: "identified", answer: "Hi" }));
    expect(answerOf(await run({ question: "What is this?", image: null, inputType: "text" })).status).toBe("fallback");
    expect(events[0]?.[1]).toEqual({ reason: "schema" });
  });

  it("accepts JSON wrapped in a code fence", async () => {
    const { run } = setup("```json\n" + reply({ name: "Neem", species_id: "neem", answer: "This is a neem tree. Its leaves are bitter." }) + "\n```");
    expect(answerOf(await run({ question: null, image: photo, inputType: "photo" })).name).toBe("Neem");
  });

  it("does not add the safety line just because an answer mentions eating", async () => {
    const { run } = setup(
      reply({ name: "Red-vented bulbul", species_id: "red-vented-bulbul", answer: "This is a red-vented bulbul. Bulbuls eat small fruits." }),
    );
    expect(answerOf(await run({ question: "What bird is this?", image: null, inputType: "text" })).safetyNote).toBeNull();
  });

  it("analytics events carry only a reason, never the question or answer", async () => {
    const { run, events } = setup("plain text about a secret question");
    await run({ question: "My secret question", image: null, inputType: "text" });
    expect(JSON.stringify(events)).not.toMatch(/secret/i);
  });

  it("the prompt sends the age band and species list, never a nickname", async () => {
    const { run, callModel } = setup(reply({ name: "Neem", species_id: "neem", answer: "A neem tree. Its leaves are bitter." }));
    await run({ question: "What tree is this?", image: null, inputType: "text" });
    const messages = callModel.mock.calls[0]?.[0] ?? [];
    const system = messages[0]?.role === "system" ? messages[0].content : "";
    expect(system).toContain("a child aged 6 to 8 living in Pune");
    expect(system).toContain("hairy-caterpillar | Hairy caterpillar | RISKY");
    expect(system).toContain("Look, don't touch. Ask a grown-up first.");
    expect(JSON.stringify(messages)).not.toMatch(/nickname/i);
  });
});
